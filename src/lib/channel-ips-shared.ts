/** Fallback when channel_ips table is empty or not migrated yet */
export const DEFAULT_CHANNEL_IPS: Record<string, readonly string[]> = {
  varsity: ['Varsity English', 'Varsity Hindi', 'Varsity MF', 'Bootcamp'],
  'zerodha-online': ['IPO', 'Product', 'Podcast'],
  'cash-and-copium': ['C&C'],
  'zerodha-backoffice': ['Backoffice'],
  'la-social': ['PS', 'Zero1'],
}

export function defaultIpNamesForChannelSlug(slug: string | null | undefined): string[] {
  if (!slug) return []
  return [...(DEFAULT_CHANNEL_IPS[slug] ?? [])]
}

export function mergeIpFilterOptions(configured: string[], fromProjects: string[]): string[] {
  const merged = new Set<string>()
  for (const name of configured) {
    const t = name.trim()
    if (t && t !== '—' && t !== 'TBD') merged.add(t)
  }
  for (const name of fromProjects) {
    const t = name.trim()
    if (t && t !== '—' && t !== 'TBD') merged.add(t)
  }
  return [...merged].sort((a, b) => a.localeCompare(b))
}