import { redirect } from 'next/navigation'
import { requireChannelAdmin } from '@/lib/channel-context'
import { fetchChannelMembers } from '@/lib/data/channel-access'
import { fetchHolidays } from '@/lib/data/holidays'
import { fetchStageSlaConfig, fetchSettingsActivityLogs } from '@/lib/data/stage-sla'
import { ensureChannelIpDefaults, fetchChannelIpsFresh } from '@/lib/data/channel-ips'
import { setStageSlaCache } from '@/lib/timelines'
import { SettingsClient } from '@/components/settings/SettingsClient'
import { isSuperAdmin, isExternalClientAdmin } from '@/lib/views'
import { usesExternalIntakeFlow } from '@/lib/zerodha-sla'
import { isLaSocialChannelDbName } from '@/lib/la-social-sla'

export default async function SettingsPage() {
  const { profile, channel, channelRole } = await requireChannelAdmin()
  const externalIntake = usesExternalIntakeFlow(channel.dbName)
  const channelScopedSla = externalIntake || isLaSocialChannelDbName(channel.dbName)
  if (isExternalClientAdmin(channelRole)) redirect('/dashboard')

  const [members, holidays, stageSla, slaActivity] = await Promise.all([
    fetchChannelMembers(channel.slug),
    fetchHolidays(),
    fetchStageSlaConfig(channel.dbName),
    fetchSettingsActivityLogs(channel.slug, channelScopedSla),
  ])

  await ensureChannelIpDefaults(channel.slug)
  const channelIps = await fetchChannelIpsFresh(channel.slug)

  setStageSlaCache(stageSla, channel.dbName)

  return (
    <SettingsClient
      members={members}
      channelSlug={channel.slug}
      channelName={channel.name}
      holidays={holidays}
      currentUserId={profile.id}
      canManageRoles={isSuperAdmin(profile.role)}
      showSlaSettings={!isExternalClientAdmin(channelRole ?? '')}
      stageSla={stageSla}
      slaActivity={slaActivity}
      channelDbName={channel.dbName}
      channelIps={channelIps}
    />
  )
}
