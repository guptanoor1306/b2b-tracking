import { revalidateTag, unstable_cache } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { canUseDataCache, createCachedReadClient } from '@/lib/supabase/cache-read'
import { channelIpsCacheTag } from '@/lib/cache-tags'
import { defaultIpNamesForChannelSlug } from '@/lib/channel-ips-shared'

export type ChannelIpRow = {
  id: string
  channel_slug: string
  name: string
  sort_order: number
  created_at: string
}

async function fetchChannelIpsRowsUncached(channelSlug: string): Promise<ChannelIpRow[]> {
  const supabase = canUseDataCache() ? createCachedReadClient() : await createClient()
  const { data, error } = await supabase
    .from('channel_ips')
    .select('*')
    .eq('channel_slug', channelSlug)
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true })

  if (error) return []
  return (data ?? []) as ChannelIpRow[]
}

const fetchChannelIpsCached = (channelSlug: string) =>
  unstable_cache(
    async () => fetchChannelIpsRowsUncached(channelSlug),
    ['channel-ips', channelSlug],
    { revalidate: 300, tags: [channelIpsCacheTag(channelSlug)] },
  )()

/** Insert default IP names when a channel has none (e.g. migration seed missed). */
export async function ensureChannelIpDefaults(channelSlug: string): Promise<void> {
  const defaults = defaultIpNamesForChannelSlug(channelSlug)
  if (!defaults.length) return

  const supabase = await createClient()
  const { count, error: countError } = await supabase
    .from('channel_ips')
    .select('*', { count: 'exact', head: true })
    .eq('channel_slug', channelSlug)

  if (countError) return
  if ((count ?? 0) > 0) return

  const rows = defaults.map((name, index) => ({
    channel_slug: channelSlug,
    name,
    sort_order: index + 1,
  }))

  let { error } = await supabase.from('channel_ips').insert(rows)
  if (error && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const admin = createAdminClient()
    ;({ error } = await admin.from('channel_ips').insert(rows))
  }
  if (!error) {
    revalidateTag(channelIpsCacheTag(channelSlug), 'max')
  }
}

export async function fetchChannelIpsFresh(channelSlug: string): Promise<ChannelIpRow[]> {
  return fetchChannelIpsRowsUncached(channelSlug)
}

export async function fetchChannelIps(channelSlug: string | null | undefined): Promise<ChannelIpRow[]> {
  if (!channelSlug) return []
  try {
    if (canUseDataCache()) return fetchChannelIpsCached(channelSlug)
    return fetchChannelIpsRowsUncached(channelSlug)
  } catch {
    return []
  }
}

export async function fetchChannelIpNames(channelSlug: string | null | undefined): Promise<string[]> {
  const rows = await fetchChannelIps(channelSlug)
  if (rows.length) return rows.map(r => r.name)
  return defaultIpNamesForChannelSlug(channelSlug)
}