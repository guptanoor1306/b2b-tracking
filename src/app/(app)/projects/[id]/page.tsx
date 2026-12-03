import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getSessionProfile } from '@/lib/auth'
import { ProjectDetailPageContent } from '@/components/projects/ProjectDetailPageContent'
import { ProjectDetailLoadingSkeleton } from '@/components/projects/ProjectDetailLoadingSkeleton'

type Params = Promise<{ id: string }>

export default async function ProjectDetailPage({ params }: { params: Params }) {
  const { id } = await params
  const profile = await getSessionProfile()
  if (!profile) redirect('/login')

  return (
    <Suspense fallback={<ProjectDetailLoadingSkeleton />}>
      <ProjectDetailPageContent id={id} profile={profile} />
    </Suspense>
  )
}