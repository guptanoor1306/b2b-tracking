'use server'

import { revalidatePath } from 'next/cache'
import { getSessionProfile } from '@/lib/auth'
import { getActiveChannelRole } from '@/lib/channel-context'
import { effectiveRoleForChannel, isInternalRole, isSuperAdmin } from '@/lib/views'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { usesAutomatedQcChannel } from '@/lib/automated-qc'
import { revalidateProjectsListCache } from '@/lib/revalidate-project-list'
import {
  AUTOMATED_QC_BUCKET,
  AUTOMATED_QC_MAX_BYTES,
  automatedQcStoragePath,
  extForAutomatedQcMime,
  resolveAutomatedQcMime,
} from '@/lib/automated-qc-storage'

async function assertInternalProjectAccess(projectId: string) {
  const session = await getSessionProfile()
  if (!session) {
    return { error: 'Unauthorized' as const, session: null, project: null }
  }
  const channelRole = await getActiveChannelRole(session)
  const effectiveRole = effectiveRoleForChannel(channelRole, session.role)
  if (!isInternalRole(effectiveRole) && !isSuperAdmin(session.role)) {
    return { error: 'Unauthorized' as const, session: null, project: null }
  }

  const supabase = await createClient()
  const { data: project, error } = await supabase
    .from('projects')
    .select('id, channel, automated_qc_screenshot_path')
    .eq('id', projectId)
    .single()

  if (error || !project) return { error: 'Project not found' as const, session: null, project: null }
  if (!usesAutomatedQcChannel(project.channel)) {
    return { error: 'Automated QC is not used for this channel.' as const, session: null, project: null }
  }

  return { error: null, session, project }
}

async function removeStoredScreenshot(path: string | null | undefined) {
  if (!path?.trim()) return
  const admin = createAdminClient()
  await admin.storage.from(AUTOMATED_QC_BUCKET).remove([path])
}

export async function uploadAutomatedQcScreenshot(
  projectId: string,
  formData: FormData,
): Promise<{ path?: string; error?: string }> {
  const gate = await assertInternalProjectAccess(projectId)
  if (gate.error || !gate.project) return { error: gate.error ?? 'Unauthorized' }

  const file = formData.get('screenshot')
  if (!(file instanceof File) || file.size === 0) {
    return { error: 'Choose an image to upload.' }
  }
  const resolvedMime = resolveAutomatedQcMime(file)
  if (!resolvedMime) {
    return { error: 'Use a JPEG, PNG, WebP, or GIF image (HEIC/PDF not supported).' }
  }
  if (file.size > AUTOMATED_QC_MAX_BYTES) {
    return { error: `Image must be under ${Math.round(AUTOMATED_QC_MAX_BYTES / (1024 * 1024))} MB. Try a smaller screenshot or export as JPEG.` }
  }

  const ext = extForAutomatedQcMime(resolvedMime, file.name)
  const path = automatedQcStoragePath(projectId, ext)
  const buffer = Buffer.from(await file.arrayBuffer())
  const admin = createAdminClient()

  if (gate.project.automated_qc_screenshot_path && gate.project.automated_qc_screenshot_path !== path) {
    await removeStoredScreenshot(gate.project.automated_qc_screenshot_path)
  }

  const { error: uploadError } = await admin.storage.from(AUTOMATED_QC_BUCKET).upload(path, buffer, {
    upsert: true,
    contentType: resolvedMime,
    cacheControl: '3600',
  })
  if (uploadError) return { error: uploadError.message }

  const supabase = await createClient()
  const { error: updateError } = await supabase
    .from('projects')
    .update({
      automated_qc_screenshot_path: path,
      updated_at: new Date().toISOString(),
    })
    .eq('id', projectId)

  if (updateError) return { error: updateError.message }

  revalidatePath(`/projects/${projectId}`)
  revalidatePath('/board')
  revalidateProjectsListCache(gate.project.channel)
  return { path }
}

export async function removeAutomatedQcScreenshot(projectId: string): Promise<{ error?: string }> {
  const gate = await assertInternalProjectAccess(projectId)
  if (gate.error || !gate.project) return { error: gate.error ?? 'Unauthorized' }

  await removeStoredScreenshot(gate.project.automated_qc_screenshot_path)

  const supabase = await createClient()
  const { error } = await supabase
    .from('projects')
    .update({
      automated_qc_screenshot_path: null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', projectId)

  if (error) return { error: error.message }

  revalidatePath(`/projects/${projectId}`)
  revalidatePath('/board')
  revalidateProjectsListCache(gate.project.channel)
  return {}
}

export async function getAutomatedQcScreenshotSignedUrl(
  projectId: string,
): Promise<{ url?: string; error?: string }> {
  const gate = await assertInternalProjectAccess(projectId)
  if (gate.error || !gate.project) return { error: gate.error ?? 'Unauthorized' }

  const path = gate.project.automated_qc_screenshot_path
  if (!path?.trim()) return { url: undefined }

  const admin = createAdminClient()
  const { data, error } = await admin.storage.from(AUTOMATED_QC_BUCKET).createSignedUrl(path, 3600)
  if (error) return { error: error.message }
  if (!data?.signedUrl) return { error: 'Could not load screenshot from storage.' }
  return { url: data.signedUrl }
}
