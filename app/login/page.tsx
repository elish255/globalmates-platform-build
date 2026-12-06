import type { Metadata } from 'next'
import Link from 'next/link'
import { AppShell } from '@/components/app-shell'
import { AuthForm } from '@/components/auth-form'
export const metadata: Metadata = { title: 'Log in' }
export default function LoginPage() { return <AppShell><main className="mx-auto grid min-h-[75vh] max-w-[1100px] items-center gap-12 px-5 py-14 md:grid-cols-[.9fr_1.1fr] md:px-10"><div><p className="text-[10px] uppercase tracking-[.3em] text-[#d6b56d]">Welcome back</p><h1 className="mt-4 font-serif text-5xl">Your world,<br/><i className="text-[#d6b56d]">a little closer.</i></h1><p className="mt-5 max-w-sm text-sm leading-7 text-white/55">Sign in to follow your applications and keep your next step in view.</p></div><div className="border border-white/10 bg-[#151515] p-6 md:p-9"><h2 className="mb-6 font-serif text-2xl">Log in to GLOBALMATES</h2><AuthForm mode="login"/><p className="mt-6 text-center text-xs text-white/45">New to GLOBALMATES? <Link href="/register" className="text-[#f0d9a0]">Create an account</Link></p></div></main></AppShell> }
