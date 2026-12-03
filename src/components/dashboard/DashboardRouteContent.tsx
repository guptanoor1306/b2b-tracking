import { redirect } from 'next/navigation'
import { getActiveChannelRole, getActiveChannelDbName } from '@/lib/channel-context'
import { DashboardPageContent } from '@/components/dashboard/DashboardPageContent'
import { mustRedirectDashboardToBoard } from '@/lib/channel-landing'
import type { Profile } from '@/lib/types'

type Props = {
  month: string
  profile: Profile
}

export async function DashboardRouteContent({ month, profile }: Props) {
  const [channelName, channelRole] = await Promise.all([
    getActiveChannelDbName(),
    getActiveChannelRole(profile),
  ])

  if (mustRedirectDashboardToBoard(profile, channelRole)) {
    redirect('/board')
  }

  return (
    <DashboardPageContent
      month={month}
      profile={profile}
      channelName={channelName}
      channelRole={channelRole}
    />
  )
}