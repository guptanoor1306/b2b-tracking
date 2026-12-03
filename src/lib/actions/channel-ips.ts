'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { requireChannelAdmin } from '@/lib/channel-context'
import { createClient } from '@/lib/supabase/server'
import { channelIpsCacheTag } from '@/lib/cache-tags'

export async function addChannelIp(channelSlug: string, name: string) {
  const { channel } = await requireChannelAdmin()
  if (channel.slug !== channelSlug) return { error: 'Channel mismatch' }

  const trimmed = name.trim()
  if (!trimmed) return { error: 'Enter an IP name' }
  if (trimmed.length > 120) return { error: 'Name is too long' }

  const supabase = await createClient()
  const { data: existing } = await supabase
    .from('channel_ips')
    .select('sort_order')
    .eq('channel_slug', channelSlug)
    .order('sort_order', { ascending: false })
    .limit(1)

  const sort_order = (existing?.[0]?.sort_order ?? 0) + 1

  const { error } = await supabase.from('channel_ips').insert({
    channel_slug: channelSlug,
    name: trimmed,
    sort_order,
  })

  if (error) {
    if (error.code === '23505') return { error: 'This IP already exists for the channel.' }
    return { error: error.message }
  }

  revalidateTag(channelIpsCacheTag(channelSlug), 'max')
  revalidatePath('/settings')
  revalidatePath('/board')
  revalidatePath('/dashboard')
  return { success: true }
}

export async function removeChannelIp(id: string, channelSlug: string) {
  const { channel } = await requireChannelAdmin()
  if (channel.slug !== channelSlug) return { error: 'Channel mismatch' }

  const supabase = await createClient()
  const { error } = await supabase
    .from('channel_ips')
    .delete()
    .eq('id', id)
    .eq('channel_slug', channelSlug)

  if (error) return { error: error.message }

  revalidateTag(channelIpsCacheTag(channelSlug), 'max')
  revalidatePath('/settings')
  revalidatePath('/board')
  revalidatePath('/dashboard')
  return { success: true }
}