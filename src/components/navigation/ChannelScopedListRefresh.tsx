'use client'

import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useActiveChannel } from '@/context/ChannelContext'

const LIST_PATHS = new Set(['/board', '/dashboard'])
const STORAGE_KEY = 'b2b-scoped-list'

/**
 * Next.js can reuse a prefetched/cached /board or /dashboard RSC for the old active-channel cookie.
 * Refresh once when the channel slug and list path pair changes.
 */
export function ChannelScopedListRefresh() {
  const pathname = usePathname()
  const router = useRouter()
  const channelSlug = useActiveChannel()?.slug ?? ''

  useEffect(() => {
    if (!channelSlug || !LIST_PATHS.has(pathname)) return

    const token = `${channelSlug}:${pathname}`
    const prev = sessionStorage.getItem(STORAGE_KEY)
    sessionStorage.setItem(STORAGE_KEY, token)

    if (prev != null && prev !== token) {
      router.refresh()
    }
  }, [channelSlug, pathname, router])

  return null
}