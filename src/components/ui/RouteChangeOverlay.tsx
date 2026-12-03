'use client'

import { Loader2 } from 'lucide-react'

export function RouteChangeOverlay({ active, label = 'Loading…' }: { active: boolean; label?: string }) {
  if (!active) return null
  return (
    <div
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-3 bg-white/55 backdrop-blur-[2px]"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <Loader2 className="h-9 w-9 animate-spin text-violet-600" aria-hidden />
      <p className="text-sm font-medium text-zinc-700">{label}</p>
    </div>
  )
}