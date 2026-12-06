import Image from 'next/image'
import {notFound,redirect} from 'next/navigation'
import {AppShell} from '@/components/app-shell'
import {AccountSettings} from '@/components/account-settings'
import {createClient} from '@/lib/supabase/server'
export default async function AccountPage(){const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login?next=/account');const {data:profile}=await supabase.from('profiles').select('id,full_name,country,avatar_path').eq('id',user.id).maybeSingle();if(!profile)notFound();let avatarUrl:string|null=null;if(profile.avatar_path){const {data}=await supabase.storage.from('user-avatars').createSignedUrl(profile.avatar_path,300);avatarUrl=data?.signedUrl??null}return <AppShell><main className="mx-auto min-h-[70vh] max-w-[1100px] px-5 py-12 md:px-10"><a href="/dashboard" className="text-xs text-white/45">← My account</a><p className="mt-7 text-[10px] uppercase tracking-[.3em] text-[#d6b56d]">Account settings</p><h1 className="mt-3 font-serif text-4xl">Your profile</h1><AccountSettings profile={{...profile,avatarUrl}}/></main></AppShell>}
