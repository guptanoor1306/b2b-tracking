'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { requireChannelAdmin } from '@/lib/channel-context'
import { ensureChannelIpDefaults, fetchChannelIpsFresh } from '@/lib/data/channel-ips'
import { channelIpsCacheTag } from '@/lib/cache-tags'

/** Manual recovery if Settings list is empty (migration partial / RLS). */
export async function seedChannelIpDefaultsAction(channelSlug: string) {
  await requireChannelAdmin()
  await ensureChannelIpDefaults(channelSlug)
  revalidateTag(channelIpsCacheTag(channelSlug), 'max')
  revalidatePath('/settings')
  const rows = await fetchChannelIpsFresh(channelSlug)
  if (!rows.length) {
    return {
      error:
        'Could not seed IPs. Confirm `supabase/migration-channel-ips.sql` ran and `channels` includes this workspace slug.',
    }
  }
  return { success: true, count: rows.length }
}