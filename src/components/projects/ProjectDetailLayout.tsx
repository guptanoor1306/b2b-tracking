'use client'

import {
  Project, Profile, StageHistory, Comment, HoldPeriod, RpCut,
  ClientReviewSubmission, QcReviewSubmission,
} from '@/lib/types'
import { isLaSocialChannelDbName } from '@/lib/la-social-sla'
import { Button } from '@/components/ui/Button'
import { AssigneeAvatar } from '@/components/ui/AssigneeAvatar'
import { ProjectSectionsGrid, pendingContentCount, isProjectIntakeView } from '@/components/projects/ProjectSectionsGrid'
import { RequestReviewBar, DeclinedRequestNotice, PendingRequestNotice, ResubmitRequestBanner, ResubmittedRequestNotice } from '@/components/projects/RequestReviewBar'
import {
  isPendingRequestReview, isDeclinedRequest, isResubmittedRequest, isAwaitingRequestReview, suppressProductionMetrics,
} from '@/lib/zerodha-sla'
import { ProjectEditModal } from '@/components/projects/ProjectEditModal'
import { DeleteProjectButton } from '@/components/projects/DeleteProjectButton'
import { ProjectHoldButton } from '@/components/projects/ProjectHoldButton'
import { ProjectHoldReasonPanel } from '@/components/projects/ProjectHoldReasonPanel'
import { StagePipelineGantt } from '@/components/projects/StagePipelineGantt'
import { effectiveStatusHealth, resolveTargetReleaseDate } from '@/lib/timelines'
import { formatDate } from '@/lib/utils'
import {
  healthLabel, HEALTH_PILL_V2,
} from '@/lib/design/theme-v2'
import { pipelineProgressPercentForChannel } from '@/lib/zerodha-sla'
import { DuplicateRequestButton } from '@/components/projects/DuplicateRequestButton'
import { AutomatedQcStageGate } from '@/components/projects/AutomatedQcModal'
import { usesAutomatedQcChannel } from '@/lib/automated-qc'
import { Pencil } from 'lucide-react'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { useStoredListHref } from '@/lib/useStoredListHref'

type Props = {
  project: Project
  displayStage: string
  internal: boolean
  canEdit?: boolean
  canEditLinks?: boolean
  canEditCopy?: boolean
  canEditIntakeMaterials?: boolean
  canViewRpCuts?: boolean
  canEditRpCuts?: boolean
  canSendReminder?: boolean
  canReviewRequest?: boolean
  canResubmitRequest?: boolean
  canDuplicateRequest?: boolean
  holidays?: string[]
  users: Profile[]
  graphicsDesigners: Profile[]
  history: StageHistory[]
  holdPeriods?: HoldPeriod[]
  comments: Comment[]
  rpCuts?: RpCut[]
  clientReviewSubmissions?: ClientReviewSubmission[]
  canSubmitClientReview?: boolean
  internalView?: boolean
  qcSubmissions?: QcReviewSubmission[]
  currentQcSubmission?: QcReviewSubmission | null
  canSubmitQcReview?: boolean
  automatedQcScreenshotUrl?: string | null
  channelIpOptions?: string[]
}

export function ProjectDetailLayout({
  project, displayStage, internal, canEdit = true,
  canEditLinks = false, canEditCopy = false, canEditIntakeMaterials = false,
  canViewRpCuts = false, canEditRpCuts = false,
  canSendReminder = false, canReviewRequest = false, canResubmitRequest = false, canDuplicateRequest = false,
  holidays = [], users, graphicsDesigners, history, holdPeriods = [], comments, rpCuts = [],
  clientReviewSubmissions = [], canSubmitClientReview = false,
  internalView = false, qcSubmissions = [], currentQcSubmission = null, canSubmitQcReview = false,
  automatedQcScreenshotUrl = null,
  channelIpOptions = [],
}: Props) {
  const currentAssignee = project.stage_assignee?.name ?? null
  const assigneeId = project.stage_assignee?.id
  const [editOpen, setEditOpen] = useState(false)
  const hideMetrics = suppressProductionMetrics(project)
  const pendingReview = isPendingRequestReview(project)
  const declined = isDeclinedRequest(project)
  const resubmitted = isResubmittedRequest(project)
  const awaitingReview = isAwaitingRequestReview(project)
  const targetRelease = hideMetrics ? null : resolveTargetReleaseDate(project, holidays)
  const progress = hideMetrics
    ? 0
    : pipelineProgressPercentForChannel(project.current_stage, project.channel)
  const healthPill = HEALTH_PILL_V2[effectiveStatusHealth(project)] ?? 'bg-zinc-100 text-zinc-600 border-zinc-200'

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.location.hash !== '#la-social-content-links') return
    const el = document.getElementById('la-social-content-links')
    if (!el) return
    window.requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }, [project.id])

  const isLaSocial = isLaSocialChannelDbName(project.channel)
  const intakeView = isProjectIntakeView(project)
  const pendingLinks = pendingContentCount(project, { checkLinks: canEditLinks, checkCopy: false, intakeView })
  const pendingCopy = pendingContentCount(project, { checkLinks: false, checkCopy: canEditCopy, intakeView })

  const pipelineSection = (
    <section className="w-full min-w-0 overflow-x-auto">
      <div className="mb-3">
        <h2 className="text-base font-semibold text-zinc-900">Pipeline timeline</h2>
        {!internal && (
          <p className="mt-0.5 text-xs text-zinc-500">Your view of production stages</p>
        )}
        {internal && canEdit && (
          <p className="mt-0.5 text-xs text-zinc-500">Drag to move dates · resize edges</p>
        )}
      </div>
      <StagePipelineGantt
        history={history}
        holdPeriods={holdPeriods}
        project={project}
        currentStage={project.current_stage}
        projectId={project.id}
        currentAssignee={currentAssignee}
        currentAssigneeId={assigneeId}
        canSendReminder={canSendReminder && internal}
        canEdit={canEdit && internal}
        holidays={holidays}
        externalView={!internal}
      />
    </section>
  )

  const boardHref = useStoredListHref('/board')

  return (
    <div className="theme-v2 min-h-0 max-w-full space-y-4 pb-8 pt-1">
      <Link
        href={boardHref}
        prefetch={false}
        className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-violet-600 transition-colors"
      >
        ← Board
      </Link>

      {/* Compact header */}
      <div className="rounded-xl border border-zinc-200/80 bg-white px-4 py-3 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400">
              {project.content_id}
            </span>
            <h1 className="text-base font-bold leading-snug text-zinc-900 sm:text-lg break-words">
              {project.title}
            </h1>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            {internal && !hideMetrics && (
              <span className={cn(
                'rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide',
                healthPill,
              )}>
                {healthLabel(effectiveStatusHealth(project))}
              </span>
            )}
            {resubmitted && !internal && (
              <span className="rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-sky-800">
                Resubmitted
              </span>
            )}
            {pendingReview && !internal && (
              <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
                Awaiting review
              </span>
            )}
            {resubmitted && internal && (
              <span className="rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-sky-800">
                Resubmitted
              </span>
            )}
            {declined && !resubmitted && (
              <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-red-700">
                Declined
              </span>
            )}
            {canDuplicateRequest && !internal && (
              <DuplicateRequestButton project={project} />
            )}
            {canEdit && internal && !pendingReview && (
              <>
                <ProjectHoldButton projectId={project.id} isOnHold={!!project.is_on_hold} />
                <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)} className="v2-btn-secondary h-7 text-xs px-2">
                  <Pencil size={11} /> Edit
                </Button>
                <DeleteProjectButton projectId={project.id} projectTitle={project.title} />
              </>
            )}
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="text-zinc-400">Assignee</span>
            {currentAssignee && assigneeId ? (
              <>
                <AssigneeAvatar name={currentAssignee} id={assigneeId} size="sm" theme="light" />
                <span className="font-medium text-zinc-800">{currentAssignee}</span>
              </>
            ) : (
              <span className="text-zinc-400">—</span>
            )}
          </span>
          <span><span className="text-zinc-400">Stage</span> <span className="font-medium text-zinc-800">{displayStage}</span></span>
          {!hideMetrics && (
            <span><span className="text-zinc-400">Release</span> <span className="font-medium text-zinc-800">{targetRelease ? formatDate(targetRelease, 'dd MMM yyyy') : '—'}</span></span>
          )}
          <span><span className="text-zinc-400">IP</span> <span className="font-medium text-zinc-800">{project.ip}{project.content_type ? ` · ${project.content_type}` : ''}</span></span>
          {internal && project.editor && (
            <span><span className="text-zinc-400">Editor</span> <span className="font-medium text-zinc-800">{project.editor}</span></span>
          )}
        </div>

        {internal && !hideMetrics && (
          <div className="mt-2.5 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100">
              <div className="h-full rounded-full bg-violet-600 transition-all" style={{ width: `${progress}%` }} />
            </div>
            <span className="shrink-0 text-[10px] font-semibold tabular-nums text-zinc-500">{progress}%</span>
          </div>
        )}

        {(pendingLinks > 0 || pendingCopy > 0) && (
          <p className="mt-2 text-[11px] text-amber-700">
            {pendingLinks + pendingCopy} field{pendingLinks + pendingCopy !== 1 ? 's' : ''} pending below
          </p>
        )}
      </div>

      {canReviewRequest && awaitingReview && (
        <RequestReviewBar projectId={project.id} resubmitted={resubmitted} />
      )}
      {!internal && pendingReview && (
        <PendingRequestNotice />
      )}
      {!internal && resubmitted && (
        <ResubmittedRequestNotice />
      )}
      {!internal && declined && canResubmitRequest && (
        <ResubmitRequestBanner projectId={project.id} />
      )}
      {!internal && declined && !canResubmitRequest && (
        <DeclinedRequestNotice />
      )}

      <div className={cn(
        project.is_on_hold && 'lg:grid lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start lg:gap-4',
      )}>
        <div className="min-w-0 space-y-4">
      <ProjectSectionsGrid
        project={project}
        comments={comments}
        rpCuts={rpCuts}
        canEditLinks={canEditLinks}
        canEditCopy={canEditCopy}
        canEditIntakeMaterials={canEditIntakeMaterials}
        canViewRpCuts={canViewRpCuts}
        canEditRpCuts={canEditRpCuts}
        clientReviewSubmissions={clientReviewSubmissions}
        canSubmitClientReview={canSubmitClientReview}
        internalView={internal}
        qcSubmissions={qcSubmissions}
        currentQcSubmission={currentQcSubmission}
        canSubmitQcReview={canSubmitQcReview}
        pipeline={intakeView ? pipelineSection : undefined}
      />

      {!intakeView && pipelineSection}

      {internal && usesAutomatedQcChannel(project.channel) && (
        <AutomatedQcStageGate
          projectId={project.id}
          currentStage={project.current_stage}
          screenshotPath={project.automated_qc_screenshot_path}
          initialPreviewUrl={automatedQcScreenshotUrl}
          internalView={internal}
        />
      )}

      {internal && (
        <ProjectEditModal
          open={editOpen}
          onClose={() => setEditOpen(false)}
          project={project}
          users={users}
          channelIpOptions={channelIpOptions}
        />
      )}
        </div>

        {project.is_on_hold && (
          <ProjectHoldReasonPanel
            projectId={project.id}
            holdPeriods={holdPeriods}
            isOnHold={!!project.is_on_hold}
            canEdit={canEdit && internal}
          />
        )}
      </div>
    </div>
  )
}
