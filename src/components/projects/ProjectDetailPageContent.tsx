import { notFound } from 'next/navigation'
import { fetchProjectById } from '@/lib/data/projects'
import { fetchRpCuts } from '@/lib/data/rp-cuts'
import { fetchChannelMembers } from '@/lib/data/channel-access'
import { createClient } from '@/lib/supabase/server'
import { ProjectDetailLayout } from '@/components/projects/ProjectDetailLayout'
import {
  isInternalRole,
  usesInternalPipelineView,
  mapInternalToExternalStage,
  canEditProjects,
  canSendStageReminder,
  effectiveRoleForChannel,
  canEditProjectLinks,
  canEditProjectCopy,
  canViewRpCuts,
  canEditRpCuts,
  canReviewExternalRequest,
  canEditIntakeMaterials,
  canCreateExternalRequest,
  canSubmitClientReviewFeedback,
  canSubmitQcReviewFeedback,
  canResubmitDeclinedRequest,
} from '@/lib/views'
import { fetchClientReviewSubmissions } from '@/lib/data/client-review-feedback'
import { fetchQcReviewSubmissions, fetchCurrentQcSubmission } from '@/lib/data/qc-review-feedback'
import { usesExternalIntakeFlow, isCashAndCopiumChannelDbName } from '@/lib/zerodha-sla'
import { isLaSocialChannelDbName } from '@/lib/la-social-sla'
import { fetchHolidayDates } from '@/lib/data/holidays'
import { fetchStageSlaConfig, fetchProjectHoldPeriods } from '@/lib/data/stage-sla'
import { fetchProjectStageHistory } from '@/lib/data/stage-history'
import { setStageSlaCache } from '@/lib/timelines'
import { Comment, Profile } from '@/lib/types'
import { getChannelByDbName } from '@/lib/channels'
import { fetchChannelIpNames } from '@/lib/data/channel-ips'
import { usesAutomatedQcChannel } from '@/lib/automated-qc'
import { fetchAutomatedQcScreenshotSignedUrl } from '@/lib/data/automated-qc-screenshot'
import { getActiveChannelRole, getActiveChannelDbName, getActiveChannelSlug } from '@/lib/channel-context'

type Props = {
  id: string
  profile: Profile
}

export async function ProjectDetailPageContent({ id, profile }: Props) {
  const [projectResult, channelRole, channelName, channelSlug] = await Promise.all([
    fetchProjectById(id)
      .then(project => ({ ok: true as const, project }))
      .catch(() => ({ ok: false as const, project: null })),
    getActiveChannelRole(profile),
    getActiveChannelDbName(),
    getActiveChannelSlug(),
  ])

  if (!projectResult.ok || !projectResult.project) notFound()
  const project = projectResult.project

  const role = effectiveRoleForChannel(channelRole, profile.role)
  const pipelineInternal = usesInternalPipelineView(role)
  const canManageProject = isInternalRole(role)
  const externalIntake = usesExternalIntakeFlow(project.channel)
  const showRpCuts = canViewRpCuts(role)
    && !isCashAndCopiumChannelDbName(project.channel)
    && !isLaSocialChannelDbName(project.channel)

  const channelMeta = getChannelByDbName(project.channel)
  const ipSlug = channelMeta?.slug ?? channelSlug ?? ''
  const loadAutomatedQcUrl =
    pipelineInternal
    && usesAutomatedQcChannel(project.channel)
    && Boolean(project.automated_qc_screenshot_path)

  const supabase = await createClient()

  const [
    history,
    channelMembers,
    commentsRes,
    holidays,
    stageSla,
    holdPeriods,
    rpCuts,
    clientReviewSubmissions,
    qcSubmissions,
    currentQcSubmission,
    channelIpOptions,
    automatedQcScreenshotUrl,
  ] = await Promise.all([
    fetchProjectStageHistory(id, project),
    channelSlug ? fetchChannelMembers(channelSlug) : Promise.resolve([]),
    supabase.from('comments').select('*, author:profiles!comments_created_by_fkey(id, name, email)').eq('project_id', id).order('created_at', { ascending: true }),
    fetchHolidayDates(),
    fetchStageSlaConfig(channelName),
    fetchProjectHoldPeriods(id),
    showRpCuts ? fetchRpCuts(id) : Promise.resolve([]),
    externalIntake ? fetchClientReviewSubmissions(id) : Promise.resolve([]),
    externalIntake && pipelineInternal ? fetchQcReviewSubmissions(id) : Promise.resolve([]),
    externalIntake && pipelineInternal ? fetchCurrentQcSubmission(id) : Promise.resolve(null),
    ipSlug ? fetchChannelIpNames(ipSlug) : Promise.resolve([]),
    loadAutomatedQcUrl ? fetchAutomatedQcScreenshotSignedUrl(id) : Promise.resolve(null),
  ])
  setStageSlaCache(stageSla, channelName)

  const users = canManageProject ? channelMembers : []
  const graphicsDesigners = users.filter(u => u.name.toLowerCase().includes('amit'))
  const displayStage = pipelineInternal
    ? project.current_stage
    : mapInternalToExternalStage(project.current_stage, project.channel)

  return (
    <ProjectDetailLayout
      project={project}
      displayStage={displayStage}
      internal={pipelineInternal}
      canEdit={canEditProjects(role)}
      canEditLinks={canEditProjectLinks(role)}
      canEditCopy={canEditProjectCopy(role)}
      canEditIntakeMaterials={canEditIntakeMaterials(role, project, profile.id)}
      canViewRpCuts={showRpCuts}
      canEditRpCuts={canEditRpCuts(role) && !isCashAndCopiumChannelDbName(project.channel)}
      canSendReminder={canSendStageReminder(role)}
      canReviewRequest={canReviewExternalRequest(role, channelName)}
      canResubmitRequest={canResubmitDeclinedRequest(role, project, profile.id)}
      canDuplicateRequest={canCreateExternalRequest(role, channelName)}
      holidays={holidays}
      users={users}
      graphicsDesigners={graphicsDesigners.length ? graphicsDesigners : users}
      history={history}
      holdPeriods={holdPeriods}
      comments={(commentsRes.data ?? []) as Comment[]}
      rpCuts={rpCuts}
      clientReviewSubmissions={clientReviewSubmissions}
      canSubmitClientReview={canSubmitClientReviewFeedback(role, project, profile.id)}
      qcSubmissions={qcSubmissions}
      currentQcSubmission={currentQcSubmission}
      canSubmitQcReview={canSubmitQcReviewFeedback(role, project, profile.id)}
      automatedQcScreenshotUrl={automatedQcScreenshotUrl}
      channelIpOptions={channelIpOptions}
    />
  )
}