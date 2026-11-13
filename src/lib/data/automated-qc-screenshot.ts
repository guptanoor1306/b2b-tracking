import { getSessionProfile } from '@/lib/auth'
import { getActiveChannelRole } from '@/lib/channel-context'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { usesAutomatedQcChannel } from '@/lib/automated-qc'
import { AUTOMATED_QC_BUCKET } from '@/lib/automated-qc-storage'
import { effectiveRoleForChannel, isInternalRole, isSuperAdmin } from '@/lib/views'

/** Signed preview URL for RSC — must not throw (avoids 500 on project page). */
export async function fetchAutomatedQcScreenshotSignedUrl(
  projectId: string,
): Promise<string | null> {
  try {
    const session = await getSessionProfile()
    if (!session) return null
    const channelRole = await getActiveChannelRole(session)
    const effectiveRole = effectiveRoleForChannel(channelRole, session.role)
    if (!isInternalRole(effectiveRole) && !isSuperAdmin(session.role)) return null

    const supabase = await createClient()
    const { data: project, error } = await supabase
      .from('projects')
      .select('id, channel, automated_qc_screenshot_path')
      .eq('id', projectId)
      .single()

    if (error || !project?.automated_qc_screenshot_path?.trim()) return null
    if (!usesAutomatedQcChannel(project.channel)) return null

    const admin = createAdminClient()
    const { data, error: signError } = await admin.storage
      .from(AUTOMATED_QC_BUCKET)
      .createSignedUrl(project.automated_qc_screenshot_path, 3600)

    if (signError || !data?.signedUrl) return null
    return data.signedUrl
  } catch {
    return null
  }
}
