import { Suspense } from 'react'
import { BoardLoadingSkeleton } from '@/components/board/BoardLoadingSkeleton'
import { BoardPageContent } from '@/components/board/BoardPageContent'
import { getSessionProfile } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { resolveMonthFilter } from '@/lib/utils'

type SearchParams = Promise<Record<string, string | undefined>>

export default async function BoardPage({ searchParams }: { searchParams: SearchParams }) {
  const profile = await getSessionProfile()
  if (!profile) redirect('/login')

  const params = await searchParams
  const month = resolveMonthFilter(params.month)

  return (
    <Suspense fallback={<BoardLoadingSkeleton />}>
      <BoardPageContent profile={profile} month={month} searchParams={params} />
    </Suspense>
  )
}