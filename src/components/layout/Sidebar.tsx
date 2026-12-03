'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'
import { useActiveChannel, useActiveChannelRole } from '@/context/ChannelContext'
import { useSidebar } from '@/context/SidebarContext'
import { isSuperAdmin, canManageUsers, isExternalClientAdmin } from '@/lib/views'
import {
  Home, LayoutDashboard, LogOut, Grid3X3,
  PanelLeftClose, PanelLeft, Settings, Loader2,
} from 'lucide-react'
import { AssigneeAvatar } from '@/components/ui/AssigneeAvatar'
import { useStoredListHref } from '@/lib/useStoredListHref'

const NAV = [
  { href: '/dashboard', label: 'Home', icon: Home, show: () => true },
  { href: '/board', label: 'Dashboard', icon: LayoutDashboard, show: () => true },
  {
    href: '/settings',
    label: 'Settings',
    icon: Settings,
    show: (channelRole: string | null, globalRole?: string) =>
      !isExternalClientAdmin(channelRole ?? '')
      && (isSuperAdmin(globalRole ?? '') || canManageUsers(channelRole ?? '')),
  },
] as const

export function Sidebar({ showChannelSwitcher = false }: { showChannelSwitcher?: boolean }) {
  const pathname = usePathname()
  const [pendingHref, setPendingHref] = useState<string | null>(null)
  const { profile, signOut } = useAuth()
  const channel = useActiveChannel()
  const channelRole = useActiveChannelRole()
  const { collapsed, toggle } = useSidebar()

  useEffect(() => {
    setPendingHref(null)
  }, [pathname])

  const visible = NAV.filter(n => n.show(channelRole, profile?.role))
  const boardHref = useStoredListHref('/board')
  const dashboardHref = useStoredListHref('/dashboard')

  const linkClass = (href: string, active: boolean, extra?: string) => cn(
    'relative z-10 flex min-h-11 items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors active:bg-zinc-100',
    collapsed && 'justify-center px-2',
    active
      ? 'bg-zinc-100 text-zinc-900 font-medium'
      : 'text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50',
    pendingHref === href && 'opacity-70',
    extra,
  )

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-50 flex flex-col bg-white border-r border-zinc-200 pointer-events-auto transition-[width] duration-200',
        collapsed ? 'w-[68px]' : 'w-56',
      )}
    >
      <div className={cn('flex items-center gap-3 px-4 py-5 border-b border-zinc-100', collapsed && 'justify-center px-2')}>
        <div className={cn(
          'flex h-9 w-9 items-center justify-center rounded-lg shrink-0 bg-gradient-to-br text-xs font-bold text-white',
          channel?.gradientFrom ?? 'from-violet-600',
          channel?.gradientTo ?? 'to-purple-600'
        )}>
          <span>{channel?.initial ?? '?'}</span>
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-sm font-semibold text-zinc-900 truncate">{channel?.name ?? 'Channel'}</p>
            <p className="text-[11px] text-zinc-500">Production</p>
          </div>
        )}
      </div>

      {!collapsed && showChannelSwitcher && (
        <Link
          href="/studios"
          prefetch={false}
          onClick={() => setPendingHref('/studios')}
          className={cn(
            'relative z-10 mx-2 mt-3 flex min-h-11 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 active:bg-zinc-200/80',
            pendingHref === '/studios' && 'opacity-70',
          )}
        >
          {pendingHref === '/studios' ? <Loader2 size={14} className="animate-spin" /> : <Grid3X3 size={14} />}
          All channels
        </Link>
      )}

      <nav className="flex-1 px-2 py-4 space-y-0.5">
        {visible.map(item => {
          const Icon = item.icon
          const href =
            item.href === '/board' ? boardHref
            : item.href === '/dashboard' ? dashboardHref
            : item.href
          const active = pathname === item.href || pathname.startsWith(item.href + '/')
          const pending = pendingHref === item.href
          const prefetch = item.href === '/board' || item.href === '/dashboard'
          return (
            <Link
              key={item.href}
              href={href}
              prefetch={prefetch}
              onClick={() => setPendingHref(item.href)}
              title={collapsed ? item.label : undefined}
              className={linkClass(item.href, active)}
            >
              {pending ? (
                <Loader2 size={18} className="shrink-0 animate-spin text-violet-600" />
              ) : (
                <Icon size={18} className={cn(active ? 'text-violet-600' : 'text-zinc-400')} />
              )}
              {!collapsed && <span>{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      <div className={cn('border-t border-zinc-100 px-3 py-3 space-y-1', collapsed && 'px-2')}>
        {profile && (
          <Link
            href="/account"
            prefetch={false}
            onClick={() => setPendingHref('/account')}
            title={collapsed ? 'Profile' : undefined}
            className={linkClass('/account', pathname === '/account', 'gap-2 bg-zinc-50 border border-zinc-100 mb-1 hover:bg-zinc-100 active:bg-zinc-200/80')}
          >
            <AssigneeAvatar
              name={profile.name}
              id={profile.id}
              avatarUrl={profile.avatar_url}
              size="sm"
              theme="light"
              className="shrink-0"
            />
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-xs font-medium text-zinc-700 truncate">{profile.name}</p>
                <p className="text-[10px] text-zinc-400 truncate">{profile.email}</p>
              </div>
            )}
          </Link>
        )}
        <button
          type="button"
          onClick={toggle}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={cn(
            'flex min-h-10 items-center gap-2 w-full px-3 py-2 rounded-lg text-xs text-zinc-500 hover:text-zinc-700 hover:bg-zinc-50 active:bg-zinc-100 transition-colors',
            collapsed && 'justify-center px-2'
          )}
        >
          {collapsed ? <PanelLeft size={16} /> : <PanelLeftClose size={16} />}
          {!collapsed && <span>Collapse</span>}
        </button>
        <button
          type="button"
          onClick={signOut}
          title="Sign out"
          className={cn(
            'flex min-h-10 items-center gap-2 w-full px-3 py-2 rounded-lg text-xs text-zinc-500 hover:text-red-600 hover:bg-red-50 active:bg-red-100 transition-colors',
            collapsed && 'justify-center px-2'
          )}
        >
          <LogOut size={14} />
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>
    </aside>
  )
}
