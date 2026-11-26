'use client'

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-10 h-10 rounded-full border-4 border-neutral-200 border-t-[var(--brand-primary)] animate-spin" />
      {label && <p className="text-sm text-neutral-500">{label}</p>}
    </div>
  )
}
