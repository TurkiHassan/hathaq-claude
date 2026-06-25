'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Crosshair,
  UsersThree,
  Play,
  ChartLineUp,
  Shield,
  ClockCounterClockwise,
  Atom,
} from '@phosphor-icons/react'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/',                   label: 'لوحة القيادة',      icon: Atom,                  exact: true },
  { href: '/crews',              label: 'الأطقم',             icon: UsersThree },
  { href: '/training/new',       label: 'جلسة تدريبية',      icon: Play },
  { href: '/training/history',   label: 'السجل التدريبي',    icon: ClockCounterClockwise },
  { href: '/analytics',          label: 'التحليلات',          icon: ChartLineUp },
  { href: '/red-force',          label: 'القوة الحمراء',      icon: Crosshair },
]

export default function Sidebar() {
  const path = usePathname()

  const isActive = (href: string, exact?: boolean) =>
    exact ? path === href : path === href || path.startsWith(href + '/')

  return (
    <aside className="w-[220px] shrink-0 border-l border-border-dim bg-bg-base flex flex-col sticky top-0 h-screen z-40">
      {/* Logo */}
      <div className="px-5 py-6 border-b border-border-dim">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-green/10 border border-green/30 flex items-center justify-center">
            <Shield weight="fill" size={16} className="text-green" />
          </div>
          <div>
            <div className="text-txt-primary font-bold text-base tracking-tight leading-none">حَذَّاق</div>
            <div className="text-txt-dim font-mono text-[9px] uppercase tracking-widest mt-0.5">HATHAQ v1.0</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 flex flex-col gap-0.5">
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = isActive(href, exact)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150',
                active
                  ? 'bg-green/10 text-green border border-green/20'
                  : 'text-txt-secondary hover:text-txt-primary hover:bg-bg-elevated border border-transparent'
              )}
            >
              <Icon
                weight={active ? 'fill' : 'regular'}
                size={17}
                className={active ? 'text-green' : 'text-txt-dim'}
              />
              <span>{label}</span>
              {active && (
                <span className="mr-auto w-1 h-1 rounded-full bg-green" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Footer status */}
      <div className="px-4 py-4 border-t border-border-dim">
        <div className="flex items-center gap-2 mb-3">
          <span className="dot-live" />
          <span className="text-txt-dim font-mono text-[10px] uppercase tracking-wider">النظام نشط</span>
        </div>
        <div className="text-txt-dim font-mono text-[9px] leading-relaxed">
          <div>قاعدة التدريب الرئيسية</div>
          <div className="text-txt-dim/60">SCN-GEN: محدّث</div>
        </div>
      </div>
    </aside>
  )
}
