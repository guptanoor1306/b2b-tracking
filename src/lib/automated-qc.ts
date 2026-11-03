import { VARSITY_CHANNEL_DB_NAME } from '@/lib/channels'
import { AUTOMATED_QC_STAGE } from '@/lib/constants'
import { ZERODHA_CHANNEL_DB_NAME, internalStagesForChannel, normalizeZerodhaBoardStage } from '@/lib/zerodha-sla'

export { AUTOMATED_QC_STAGE }

export function usesAutomatedQcChannel(channelDbName: string | null | undefined): boolean {
  return channelDbName === VARSITY_CHANNEL_DB_NAME || channelDbName === ZERODHA_CHANNEL_DB_NAME
}

export function normalizeAutomatedQcStage(stage: string, channelDbName?: string | null): string {
  if (channelDbName === ZERODHA_CHANNEL_DB_NAME) {
    return normalizeZerodhaBoardStage(stage, channelDbName)
  }
  return stage
}

function pipelineIndex(channelDbName: string | null | undefined, stage: string): number {
  const normalized = normalizeAutomatedQcStage(stage, channelDbName)
  return (internalStagesForChannel(channelDbName) as readonly string[]).indexOf(normalized)
}

export function isAutomatedQcComplete(screenshotPath: string | null | undefined): boolean {
  return Boolean(screenshotPath?.trim())
}

/** Block Kanban / stage picker moves that skip or leave Automated QC without a screenshot. */
export function getAutomatedQcStageMoveError(
  currentStage: string,
  newStage: string,
  channelDbName: string | null | undefined,
  screenshotPath: string | null | undefined,
): string | null {
  if (!usesAutomatedQcChannel(channelDbName)) return null

  const cur = normalizeAutomatedQcStage(currentStage, channelDbName)
  const next = normalizeAutomatedQcStage(newStage, channelDbName)
  if (cur === next) return null

  const automatedIdx = pipelineIndex(channelDbName, AUTOMATED_QC_STAGE)
  const curIdx = pipelineIndex(channelDbName, cur)
  const newIdx = pipelineIndex(channelDbName, next)
  if (automatedIdx < 0 || curIdx < 0 || newIdx < 0) return null

  if (curIdx < automatedIdx && newIdx > automatedIdx) {
    return 'Project must complete Automated QC before moving past that stage.'
  }

  if (cur === AUTOMATED_QC_STAGE && newIdx > curIdx && !isAutomatedQcComplete(screenshotPath)) {
    return 'Upload and save an Automated QC screenshot on the project page before moving forward.'
  }

  return null
}
