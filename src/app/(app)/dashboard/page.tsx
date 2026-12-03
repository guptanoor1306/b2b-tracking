import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getSessionProfile } from '@/lib/auth'
import { DashboardLoadingSkeleton } from '@/components/dashboard/DashboardLoadingSkeleton'
import { DashboardRouteContent } from '@/components/dashboard/DashboardRouteContent'
import { resolveMonthFilter } from '@/lib/utils'

type SearchParams = Promise<Record<string, string | undefined>>

export const maxDuration = 60

export default async function DashboardPage({ searchParams }: { searchParams: SearchParams }) {
  const profile = await getSessionProfile()
  if (!profile) redirect('/login')

  const params = await searchParams
  const month = resolveMonthFilter(params.month)

  return (
    <Suspense fallback={<DashboardLoadingSkeleton />}>
      <DashboardRouteContent month={month} profile={profile} />
    </Suspense>
  )
}