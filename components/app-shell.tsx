import type { ReactNode } from 'react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/globalmates-home'

export function AppShell({ children }: { children: ReactNode }) {
  return <><SiteHeader />{children}<SiteFooter /></>
}
