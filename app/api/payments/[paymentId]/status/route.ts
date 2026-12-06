import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { checkRateLimit } from '@/lib/rate-limit'

const paramsSchema=z.object({paymentId:z.string().uuid()})
function dalipayBase() {
  const value=process.env.DALIPAY_BASE_URL
  if(!value) throw new Error('Dalipay is not configured.')
  const base=new URL(value)
  if(base.protocol!=='https:'&&process.env.NODE_ENV==='production') throw new Error('Dalipay must use HTTPS.')
  return `${base.origin}${base.pathname.replace(/\/$/,'').replace(/\/api\/v1$/,'')}/api/v1`
}

export async function GET(request:NextRequest,{params}:{params:Promise<{paymentId:string}>}) {
  const supabase=await createClient()
  const {data:{user}}=await supabase.auth.getUser()
  if(!user) return NextResponse.json({error:'Please log in.'},{status:401})
  try {
    if(!await checkRateLimit(user.id,'dalipay-poll',30,60)) return NextResponse.json({error:'Please wait before checking again.'},{status:429})
    const parsed=paramsSchema.safeParse(await params)
    if(!parsed.success) return NextResponse.json({error:'Invalid payment reference.'},{status:400})
    const {data:payment}=await supabase.from('payments').select('id,user_id,application_id,amount,currency,external_id,dalipay_uuid,status,paid_at').eq('id',parsed.data.paymentId).eq('user_id',user.id).maybeSingle()
    if(!payment) return NextResponse.json({error:'Payment not found.'},{status:404})
    if(payment.status==='success'||payment.status==='failed'||payment.status==='cancelled'||payment.status==='refunded') return NextResponse.json({payment:{id:payment.id,status:payment.status,paid_at:payment.paid_at}})
    if(!payment.dalipay_uuid) return NextResponse.json({payment:{id:payment.id,status:payment.status}})
    const publicKey=process.env.DALIPAY_PUBLIC_KEY, secretKey=process.env.DALIPAY_SECRET_KEY
    if(!publicKey||!secretKey) return NextResponse.json({error:'Dalipay is not configured on the server.'},{status:503})
    const response=await fetch(`${dalipayBase()}/collections/${encodeURIComponent(payment.dalipay_uuid)}/status`,{headers:{'X-Public-Key':publicKey,'X-Secret-Key':secretKey},cache:'no-store',signal:AbortSignal.timeout(10000)})
    const result=await response.json() as {success?:boolean;data?:{uuid?:string;status?:string;amount?:number;currency?:string;external_id?:string}}
    const remote=result.data
    if(!response.ok||!result.success||!remote) return NextResponse.json({error:'Could not confirm payment status with Dalipay.'},{status:502})
    const matches=remote.uuid===payment.dalipay_uuid && remote.external_id===payment.external_id && Number(remote.amount)===Number(payment.amount) && remote.currency===payment.currency
    if(!matches) return NextResponse.json({error:'Payment details did not match this application.'},{status:502})
    const remoteStatus=remote.status?.toLowerCase() ?? ''
    const nextStatus=['success','failed','processing','cancelled','refunded'].includes(remoteStatus)?remoteStatus:'processing'
    const admin=createAdminClient()
    const {data:settlement,error:settlementError}=await admin.rpc('apply_dalipay_payment_status',{
      p_payment_id:payment.id,
      p_dalipay_uuid:payment.dalipay_uuid,
      p_external_id:payment.external_id,
      p_verified_amount:payment.amount,
      p_verified_currency:payment.currency,
      p_status:nextStatus,
    })
    if(settlementError) return NextResponse.json({error:'Verified payment status could not be saved. Please retry shortly.'},{status:503})
    const settled=Array.isArray(settlement)?settlement[0]:settlement
    if(!settled?.payment_status) return NextResponse.json({error:'Verified payment status could not be saved. Please retry shortly.'},{status:503})
    return NextResponse.json({payment:{id:payment.id,status:settled.payment_status,paid_at:settled.payment_paid_at}})
  } catch {
    return NextResponse.json({error:'Payment status is temporarily unavailable.'},{status:503})
  }
}
