import { AppShell } from '@/components/app-shell'
import { PasswordRecovery } from '@/components/password-recovery'
export default function ForgotPasswordPage() { return <AppShell><main className="mx-auto min-h-[70vh] max-w-xl px-5 py-20"><p className="text-[10px] uppercase tracking-[.3em] text-[#d6b56d]">Account recovery</p><h1 className="mt-4 font-serif text-4xl">Reset your password</h1><p className="mb-8 mt-3 text-sm leading-6 text-white/50">We&apos;ll send a recovery code to your verified phone number.</p><PasswordRecovery/></main></AppShell> }
