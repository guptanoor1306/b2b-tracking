export function ProjectDetailLoadingSkeleton() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-6 py-8">
      <div className="mb-6 h-8 w-2/3 max-w-md rounded-lg bg-zinc-200" />
      <div className="mb-2 h-4 w-40 rounded bg-zinc-100" />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="space-y-4">
          <div className="h-48 rounded-xl bg-zinc-100" />
          <div className="h-32 rounded-xl bg-zinc-100" />
        </div>
        <div className="h-64 rounded-xl bg-zinc-100" />
      </div>
    </div>
  )
}