import { redirect, notFound } from 'next/navigation'
import { AppShell } from '@/components/app-shell'
import { PaymentFlow } from '@/components/payment-flow'
import { createClient } from '@/lib/supabase/server'
export default async function PaymentPage({params}:{params:Promise<{applicationId:string}>}){
 const {applicationId}=await params;const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect(`/login?next=/payments/${applicationId}`)
 const [{data:application},{data:profile},{data:setting}]=await Promise.all([supabase.from('applications').select('id,user_id,payment_status,sponsor_id').eq('id',applicationId).eq('user_id',user.id).maybeSingle(),supabase.from('profiles').select('phone').eq('id',user.id).maybeSingle(),supabase.from('site_settings').select('value').eq('key','sponsor_service_fee').maybeSingle()])
 if(!application||!application.sponsor_id||application.payment_status==='not_required')notFound()
 const value=setting?.value as {amount?:number;currency?:string;enabled?:boolean;description?:string}|null
 if(!value?.enabled||!value.amount||!value.currency) return <AppShell><main className="mx-auto min-h-[65vh] max-w-2xl px-5 py-16"><h1 className="font-serif text-3xl">No fee is currently configured</h1><p className="mt-3 text-sm leading-6 text-white/55">No payment will be taken. Contact support if you believe this is an error.</p></main></AppShell>
 return <AppShell><main className="mx-auto min-h-[65vh] max-w-2xl px-5 py-16"><a href="/dashboard" className="text-xs text-white/45">← My account</a><div className="mt-8"><PaymentFlow applicationId={application.id} phone={profile?.phone??''} fee={{amount:value.amount,currency:value.currency,description:value.description??''}}/></div></main></AppShell>
}
