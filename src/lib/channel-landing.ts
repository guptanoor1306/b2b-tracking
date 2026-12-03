import type { Profile, ChannelMemberRole } from '@/lib/types'
import { isSuperAdmin } from '@/lib/views'
import {
  usesActionItemsDashboardForChannel,
  usesFullAdminDashboardForChannel,
} from '@/lib/views'

/** After picking a channel on /studios — Home first when the role has a Home dashboard. */
export function channelEnterLandingPath(
  profile: Profile,
  channelRole: ChannelMemberRole | null,
): '/dashboard' | '/board' {
  if (
    usesActionItemsDashboardForChannel(channelRole)
    || usesFullAdminDashboardForChannel(channelRole, profile.role)
  ) {
    return '/dashboard'
  }
  return '/board'
}

/** `/dashboard` (Home) is not available for this role — send them to the board instead. */
export function mustRedirectDashboardToBoard(
  profile: Profile,
  channelRole: ChannelMemberRole | null,
): boolean {
  if (usesActionItemsDashboardForChannel(channelRole)) return false
  if (usesFullAdminDashboardForChannel(channelRole, profile.role)) return false
  return true
}

export function resolveChannelRoleForEnter(
  profile: Profile,
  slugRole: ChannelMemberRole | null,
): ChannelMemberRole | null {
  if (isSuperAdmin(profile.role)) return 'Channel Admin'
  return slugRole
}