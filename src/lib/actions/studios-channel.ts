'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { getSessionProfile } from '@/lib/auth'
import { ACTIVE_CHANNEL_COOKIE, getChannelBySlug } from '@/lib/channels'
import { fetchUserChannelSlugs, fetchChannelRole } from '@/lib/data/channel-access'
import { channelEnterLandingPath, resolveChannelRoleForEnter } from '@/lib/channel-landing'

export type CommitChannelEnterResult =
  | { error: string }
  | { redirectTo: '/dashboard' | '/board' }

/** Set active-channel cookie and resolve landing route (no navigation). */
export async function commitChannelEnter(slug: string): Promise<CommitChannelEnterResult> {
  const profile = await getSessionProfile()
  if (!profile) return { error: 'Sign in to continue.' }

  const channel = getChannelBySlug(slug)
  if (!channel) return { error: 'Unknown channel.' }

  const [allowed, slugRole] = await Promise.all([
    fetchUserChannelSlugs(profile),
    fetchChannelRole(profile.id, slug),
  ])
  if (!allowed.includes(slug)) return { error: 'You do not have access to this channel.' }

  const jar = await cookies()
  jar.set(ACTIVE_CHANNEL_COOKIE, slug, {
    path: '/',
    maxAge: 60 * 60 * 24 * 90,
    sameSite: 'lax',
  })

  const channelRole = resolveChannelRoleForEnter(profile, slugRole)
  return { redirectTo: channelEnterLandingPath(profile, channelRole) }
}

/** Enter channel: set cookie and navigate in one server response (avoids stale-cookie double fetch). */
export async function enterStudiosChannel(slug: string): Promise<{ error: string } | void> {
  const result = await commitChannelEnter(slug)
  if ('error' in result) return { error: result.error }
  redirect(result.redirectTo)
}