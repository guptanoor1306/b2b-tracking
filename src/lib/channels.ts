/** LearnApp Studios — channel registry */
export type StudioChannel = {
  slug: string
  name: string
  dbName: string
  tagline: string
  initial: string
  /** When false, hidden from super admin overview and channel picker */
  live?: boolean
  /** Tailwind gradient stops for card */
  gradientFrom: string
  gradientTo: string
  accent: string
  ring: string
  pillBg: string
}

export const STUDIOS_CHANNELS: StudioChannel[] = [
  {
    slug: 'varsity',
    name: 'Varsity',
    dbName: 'Varsity',
    tagline: 'Personal finance & investing content',
    initial: 'V',
    gradientFrom: 'from-violet-500',
    gradientTo: 'to-purple-600',
    accent: 'text-violet-600',
    ring: 'ring-violet-200',
    pillBg: 'bg-violet-600',
  },
  {
    slug: 'zerodha-online',
    name: 'Zerodha Online',
    dbName: 'Zerodha Online',
    tagline: 'Trading & markets education',
    initial: 'ZO',
    gradientFrom: 'from-blue-500',
    gradientTo: 'to-cyan-600',
    accent: 'text-blue-600',
    ring: 'ring-blue-200',
    pillBg: 'bg-blue-600',
  },
  {
    slug: 'cash-and-copium',
    name: 'Cash & Copium',
    dbName: 'Cash & Copium',
    tagline: 'Creator channel — external intake production',
    initial: 'C',
    gradientFrom: 'from-orange-500',
    gradientTo: 'to-amber-600',
    accent: 'text-orange-600',
    ring: 'ring-orange-200',
    pillBg: 'bg-orange-600',
  },
  {
    slug: 'la-social',
    name: 'LA Social',
    dbName: 'LA Social',
    tagline: 'Social content — reels, statics, carousels & LinkedIn',
    initial: 'LS',
    gradientFrom: 'from-sky-500',
    gradientTo: 'to-indigo-600',
    accent: 'text-sky-600',
    ring: 'ring-sky-200',
    pillBg: 'bg-sky-600',
  },
  {
    slug: 'zerodha-backoffice',
    name: 'Zerodha Backoffice',
    dbName: 'Zerodha Backoffice',
    tagline: 'External intake — same flow as Cash & Copium',
    initial: 'ZB',
    gradientFrom: 'from-lime-500',
    gradientTo: 'to-green-600',
    accent: 'text-lime-700',
    ring: 'ring-lime-200',
    pillBg: 'bg-lime-600',
  },
  {
    slug: 'rohit',
    name: 'Rohit',
    dbName: 'Rohit',
    tagline: 'Creator channel',
    initial: 'R',
    live: false,
    gradientFrom: 'from-rose-500',
    gradientTo: 'to-pink-600',
    accent: 'text-rose-600',
    ring: 'ring-rose-200',
    pillBg: 'bg-rose-600',
  },
  {
    slug: 'abid-bhuvan',
    name: 'Abid-Bhuvan',
    dbName: 'Abid-Bhuvan',
    tagline: 'Creator channel',
    initial: 'AB',
    live: false,
    gradientFrom: 'from-fuchsia-500',
    gradientTo: 'to-purple-600',
    accent: 'text-fuchsia-600',
    ring: 'ring-fuchsia-200',
    pillBg: 'bg-fuchsia-600',
  },
  {
    slug: 'karthik-insta',
    name: 'Karthik Insta',
    dbName: 'Karthik Insta',
    tagline: 'Instagram-first content',
    initial: 'KI',
    live: false,
    gradientFrom: 'from-pink-500',
    gradientTo: 'to-rose-600',
    accent: 'text-pink-600',
    ring: 'ring-pink-200',
    pillBg: 'bg-pink-600',
  },
  {
    slug: 'leap-finance',
    name: 'Leap Finance',
    dbName: 'Leap Finance',
    tagline: 'Finance education',
    initial: 'LF',
    live: false,
    gradientFrom: 'from-emerald-500',
    gradientTo: 'to-teal-600',
    accent: 'text-emerald-600',
    ring: 'ring-emerald-200',
    pillBg: 'bg-emerald-600',
  },
  {
    slug: 'capital-mind',
    name: 'Capital Mind',
    dbName: 'Capital Mind',
    tagline: 'Markets & macro',
    initial: 'CM',
    live: false,
    gradientFrom: 'from-indigo-500',
    gradientTo: 'to-violet-600',
    accent: 'text-indigo-600',
    ring: 'ring-indigo-200',
    pillBg: 'bg-indigo-600',
  },
  {
    slug: 'sensibull',
    name: 'Sensibull',
    dbName: 'Sensibull',
    tagline: 'Options & derivatives',
    initial: 'S',
    live: false,
    gradientFrom: 'from-teal-500',
    gradientTo: 'to-cyan-600',
    accent: 'text-teal-600',
    ring: 'ring-teal-200',
    pillBg: 'bg-teal-600',
  },
]

export function liveStudiosChannels(): StudioChannel[] {
  return STUDIOS_CHANNELS.filter(c => c.live !== false)
}

export const VARSITY_CHANNEL_DB_NAME = 'Varsity'

export const ACTIVE_CHANNEL_COOKIE = 'active_channel'

/** Old slug before rename to Zerodha Backoffice */
const LEGACY_CHANNEL_SLUG_ALIASES: Record<string, string> = {
  'beyond-zerodha': 'zerodha-backoffice',
}

export function getChannelBySlug(slug: string): StudioChannel | undefined {
  const resolved = LEGACY_CHANNEL_SLUG_ALIASES[slug] ?? slug
  return STUDIOS_CHANNELS.find(c => c.slug === resolved)
}

export function getChannelByDbName(dbName: string): StudioChannel | undefined {
  const resolved = dbName === 'Beyond Zerodha' ? 'Zerodha Backoffice' : dbName
  return STUDIOS_CHANNELS.find(c => c.dbName === resolved)
}

export function slugToDbName(slug: string): string | null {
  return getChannelBySlug(slug)?.dbName ?? null
}

export function allChannelSlugs(): string[] {
  return STUDIOS_CHANNELS.map(c => c.slug)
}
