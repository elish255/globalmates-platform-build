import {notFound,redirect} from 'next/navigation'
import {AppShell} from '@/components/app-shell'
import {AdminNotifications} from '@/components/admin-notifications'
import {createClient} from '@/lib/supabase/server'
export default async function NotificationsPage(){const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login');const {data}=await supabase.rpc('is_globalmates_admin');if(data!==true)notFound();return <AppShell><main className="mx-auto min-h-[70vh] max-w-[1280px] px-5 py-12 md:px-10"><a href="/admin" className="text-xs text-white/50">← Admin dashboard</a><h1 className="mt-4 font-serif text-4xl">Notifications</h1><p className="mt-2 text-sm text-white/45">Send a status update directly to a member&apos;s account.</p><AdminNotifications/></main></AppShell>}
