'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Tag, Trash2 } from 'lucide-react'
import { ChannelIpRow } from '@/lib/data/channel-ips'
import { addChannelIp, removeChannelIp } from '@/lib/actions/channel-ips'
import { seedChannelIpDefaultsAction } from '@/lib/actions/channel-ips-seed'
import { defaultIpNamesForChannelSlug } from '@/lib/channel-ips-shared'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { SettingsPanel, SettingsCard, SettingsEmptyState } from '@/components/settings/SettingsLayout'

type Props = {
  channelSlug: string
  channelName: string
  ips: ChannelIpRow[]
}

export function ChannelIpsSettings({ channelSlug, channelName, ips: initial }: Props) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [seeding, setSeeding] = useState(false)
  const defaultNames = defaultIpNamesForChannelSlug(channelSlug)

  const handleAdd = async () => {
    setLoading(true)
    setError('')
    const result = await addChannelIp(channelSlug, name)
    setLoading(false)
    if (result.error) {
      setError(result.error)
      return
    }
    setName('')
    router.refresh()
  }

  const handleSeedDefaults = async () => {
    setSeeding(true)
    setError('')
    const result = await seedChannelIpDefaultsAction(channelSlug)
    setSeeding(false)
    if (result.error) {
      setError(result.error)
      return
    }
    router.refresh()
  }

  const handleRemove = async (id: string) => {
    setError('')
    const result = await removeChannelIp(id, channelSlug)
    if (result.error) {
      setError(result.error)
      return
    }
    router.refresh()
  }

  return (
    <SettingsPanel
      title="IPs (intellectual properties)"
      description={`${channelName} · options appear in project forms and board IP filters after you add them here.`}
    >
      <SettingsCard>
        <p className="mb-4 text-sm font-medium text-zinc-800">Add IP</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <Input
              label="IP name"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Varsity English"
            />
          </div>
          <Button size="sm" loading={loading} onClick={handleAdd} disabled={!name.trim()}>
            Add IP
          </Button>
        </div>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </SettingsCard>

      <SettingsCard className="mt-6">
        <p className="mb-4 text-sm font-medium text-zinc-800">Active IPs</p>
        {!initial.length ? (
          <div className="space-y-4">
            <SettingsEmptyState
              icon={Tag}
              title="No IPs yet"
              description={
                defaultNames.length
                  ? `Defaults for this channel: ${defaultNames.join(', ')}. Load them below, or add a custom IP above.`
                  : 'Add your first IP above. Team members will pick from this list when creating or editing projects.'
              }
            />
            {defaultNames.length > 0 && (
              <div className="flex justify-center">
                <Button size="sm" variant="secondary" loading={seeding} onClick={handleSeedDefaults}>
                  Load default IPs
                </Button>
              </div>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200">
            {initial.map(row => (
              <li key={row.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="text-sm font-medium text-zinc-900">{row.name}</span>
                <button
                  type="button"
                  onClick={() => void handleRemove(row.id)}
                  className="rounded-md p-2 text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600"
                  aria-label={`Remove ${row.name}`}
                >
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </SettingsCard>
    </SettingsPanel>
  )
}