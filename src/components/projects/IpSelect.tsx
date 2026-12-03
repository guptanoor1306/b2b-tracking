'use client'

import { Select } from '@/components/ui/Select'

type Props = {
  label?: string
  value: string
  options: string[]
  onChange: (value: string) => void
  required?: boolean
  placeholder?: string
  allowEmpty?: boolean
}

export function IpSelect({
  label = 'IP',
  value,
  options,
  onChange,
  required,
  placeholder = 'Select IP',
  allowEmpty = false,
}: Props) {
  const merged = value.trim() && !options.includes(value.trim())
    ? [value.trim(), ...options]
    : options
  const selectOptions = merged.map(ip => ({ value: ip, label: ip }))
  const displayValue = value.trim()

  if (!options.length) {
    return (
      <p className="text-sm text-amber-700 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2">
        No IPs configured. Ask a channel admin to add IPs under Settings → IPs.
      </p>
    )
  }

  return (
    <Select
      label={label}
      required={required}
      placeholder={placeholder}
      options={selectOptions}
      value={displayValue}
      onChange={e => onChange(e.target.value)}
    />
  )
}