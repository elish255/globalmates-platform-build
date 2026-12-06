import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { randomUUID } from 'node:crypto'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { checkRateLimit } from '@/lib/rate-limit'

const schema = z.object({ applicationId:z.string().uuid(), idempotencyKey:z.string().uuid(), provider:z.enum(['Tigo','Airtel','Halopesa','Azampesa','Mpesa']), accountNumber:z.string().regex(/^\+?[0-9]{9,15}$/) })
function dalipayBase() {
  const value = process.env.DALIPAY_BASE_URL
  if (!value) throw new Error('Dalipay is not configured.')
  const base = new URL(value)
  if (base.protocol !== 'https:' && process.env.NODE_ENV === 'production') throw new Error('Dalipay must use HTTPS in production.')
  return `${base.origin}${base.pathname.replace(/\/$/,'').replace(/\/api\/v1$/,'')}/api/v1`
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data:{user} } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({error:'Please log in to continue.'},{status:401})
  try {
    if (!await checkRateLimit(user.id,'dalipay-create',4,3600)) return NextResponse.json({error:'Too many payment attempts. Please try again later.'},{status:429})
    const parsed = schema.safeParse(await request.json())
    if (!parsed.success) return NextResponse.json({error:'Check your payment details and try again.'},{status:400})
    const { applicationId,idempotencyKey,provider,accountNumber } = parsed.data
    const admin = createAdminClient()
    const {data:existing}=await admin.from('payments').select('id,status,dalipay_uuid,application_id').eq('user_id',user.id).eq('idempotency_key',idempotencyKey).maybeSingle()
    if (existing) return existing.application_id===applicationId?NextResponse.json({payment:existing}):NextResponse.json({error:'This payment key belongs to another application.'},{status:409})
    const {data:application}=await supabase.from('applications').select('id,sponsor_id,payment_status,status').eq('id',applicationId).eq('user_id',user.id).maybeSingle()
    if (!application || !application.sponsor_id) return NextResponse.json({error:'This application is not eligible for payment.'},{status:404})
    if (!['pending','failed'].includes(application.payment_status) || ['paid','approved','rejected'].includes(application.status)) return NextResponse.json({error:'This application is not currently eligible for payment.'},{status:409})
    const {data:activePayment}=await admin.from('payments').select('id,status,dalipay_uuid,application_id').eq('user_id',user.id).eq('application_id',application.id).in('status',['pending','processing']).maybeSingle()
    if (activePayment) return NextResponse.json({payment:activePayment})
    const {data:settings}=await supabase.from('site_settings').select('value').eq('key','sponsor_service_fee').maybeSingle()
    const fee=settings?.value as {amount?:number;currency?:string;enabled?:boolean}|null
    if (!fee?.enabled || !fee.amount || fee.amount <= 0 || !fee.currency) return NextResponse.json({error:'No administrative service fee is currently enabled. No payment can be collected.'},{status:409})
    if (!Number.isInteger(fee.amount) || fee.amount > 5000000) return NextResponse.json({error:'The configured amount cannot be processed.'},{status:409})
    const externalId=`gm${randomUUID().replaceAll('-','').slice(0,26)}`
    const {data:payment,error:insertError}=await admin.from('payments').insert({user_id:user.id,application_id:application.id,amount:fee.amount,currency:fee.currency,external_id:externalId,idempotency_key:idempotencyKey,status:'pending'}).select('id,amount,currency,status').single()
    if (insertError || !payment) {
      if (insertError?.code==='23505') {
        const {data:inFlight}=await admin.from('payments').select('id,status,dalipay_uuid,application_id').eq('user_id',user.id).eq('application_id',application.id).in('status',['pending','processing']).maybeSingle()
        if (inFlight) return NextResponse.json({payment:inFlight})
      }
      return NextResponse.json({error:'A payment record could not be created.'},{status:500})
    }
    const publicKey=process.env.DALIPAY_PUBLIC_KEY
    const secretKey=process.env.DALIPAY_SECRET_KEY
    if (!publicKey||!secretKey) { await admin.from('payments').update({status:'failed'}).eq('id',payment.id); return NextResponse.json({error:'Dalipay credentials are not configured on the server.'},{status:503}) }
    try {
      const response=await fetch(`${dalipayBase()}/collections`,{method:'POST',headers:{'X-Public-Key':publicKey,'X-Secret-Key':secretKey,'Content-Type':'application/json'},body:JSON.stringify({account_number:accountNumber,amount:fee.amount,currency:fee.currency,provider,external_id:externalId,customer_name:user.user_metadata?.full_name ?? 'GLOBALMATES member'}),cache:'no-store',signal:AbortSignal.timeout(12000)})
      const result=await response.json() as {success?:boolean;message?:string;data?:{uuid?:string;status?:string;amount?:number;currency?:string;external_id?:string}}
      const item=result.data
      if (!response.ok || !result.success || !item?.uuid || item.external_id!==externalId || Number(item.amount)!==Number(fee.amount) || item.currency!==fee.currency) throw new Error('Dalipay did not accept the verified collection request.')
      const {error:updateError}=await admin.from('payments').update({dalipay_uuid:item.uuid,status:'processing'}).eq('id',payment.id).eq('status','pending')
      if (updateError) throw new Error('Could not store the Dalipay reference.')
      return NextResponse.json({payment:{...payment,status:'processing',dalipay_uuid:item.uuid},message:'Approve the mobile-money prompt on your phone.'},{status:201})
    } catch {
      await admin.from('payments').update({status:'failed'}).eq('id',payment.id).eq('status','pending')
      return NextResponse.json({error:'Dalipay could not start the collection. You can retry from your application.'},{status:502})
    }
  } catch (cause) {
    const unavailable = cause instanceof Error && cause.message === 'Dalipay is not configured.'
    return NextResponse.json({error:unavailable?'Dalipay is not configured on the server.':'Payment service unavailable.'},{status:unavailable?503:503})
  }
}
