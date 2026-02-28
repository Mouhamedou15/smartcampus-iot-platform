// ============================================================
// STATUS DOT — Indicateur online/offline/error
// ============================================================

interface StatusDotProps {
  status: 'online' | 'offline' | 'error'
  showLabel?: boolean
  size?: 'sm' | 'md'
}

const config = {
  online:  { dot: 'bg-emerald-500', label: 'En ligne',  text: 'text-emerald-700' },
  offline: { dot: 'bg-gray-400',    label: 'Hors ligne', text: 'text-gray-500' },
  error:   { dot: 'bg-rose-500',    label: 'Erreur',    text: 'text-rose-700' },
}

export function StatusDot({
  status,
  showLabel = true,
  size = 'sm',
}: StatusDotProps) {
  const c = config[status]

  return (
    <span className="inline-flex items-center gap-2">
      <span className="relative flex-shrink-0">
        <span
          className={`
            block rounded-full
            ${size === 'sm' ? 'w-2.5 h-2.5' : 'w-3 h-3'}
            ${c.dot}
          `}
        />
        {status === 'online' && (
          <span
            className={`
              absolute inset-0 rounded-full animate-ping opacity-60
              ${c.dot}
            `}
          />
        )}
      </span>
      {showLabel && (
        <span className={`text-xs font-semibold ${c.text}`}>
          {c.label}
        </span>
      )}
    </span>
  )
}

export default StatusDot
