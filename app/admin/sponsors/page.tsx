import { notFound,redirect } from 'next/navigation'
import { AppShell } from '@/components/app-shell'
import { AdminListingManager } from '@/components/admin-listing-manager'
import { createClient } from '@/lib/supabase/server'
export default async function AdminSponsorsPage(){const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login');const {data}=await supabase.rpc('is_globalmates_admin');if(data!==true)notFound();return <AppShell><main className="mx-auto max-w-[1440px] px-5 py-12 md:px-10"><a href="/admin" className="text-xs text-white/50">← Admin dashboard</a><h1 className="mt-4 font-serif text-4xl">Sponsor profiles</h1><p className="mt-2 text-sm text-white/45">Review, verify, publish, and manage profiles.</p><div className="mt-8"><AdminListingManager kind="sponsor"/></div></main></AppShell>}
