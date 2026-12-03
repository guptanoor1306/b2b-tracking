export default function AppLoading() {
  return (
    <div className="min-h-[60vh] space-y-4">
      <div className="h-1 w-full overflow-hidden rounded-full bg-zinc-200">
        <div className="h-full w-1/3 animate-pulse rounded-full bg-violet-500" />
      </div>
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-200 border-t-violet-600" />
        <p className="text-sm font-medium text-zinc-500">Loading workspace…</p>
      </div>
    </div>
  )
}
