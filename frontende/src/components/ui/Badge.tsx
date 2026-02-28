// ============================================================
// BADGE — Statut coloré réutilisable
// ============================================================

interface BadgeProps {
  variant?: 'emerald' | 'amber' | 'rose' | 'sky' | 'violet' | 'indigo' | 'teal' | 'gray'
  size?: 'sm' | 'md'
  dot?: boolean
  pulse?: boolean
  children: React.ReactNode
}

const variantStyles: Record<string, string> = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber:   'bg-amber-50 text-amber-700 border-amber-200',
  rose:    'bg-rose-50 text-rose-700 border-rose-200',
  sky:     'bg-sky-50 text-sky-700 border-sky-200',
  violet:  'bg-violet-50 text-violet-700 border-violet-200',
  indigo:  'bg-indigo-50 text-indigo-700 border-indigo-200',
  teal:    'bg-teal-50 text-teal-700 border-teal-200',
  gray:    'bg-gray-100 text-gray-600 border-gray-200',
}

const dotColors: Record<string, string> = {
  emerald: 'bg-emerald-500',
  amber:   'bg-amber-500',
  rose:    'bg-rose-500',
  sky:     'bg-sky-500',
  violet:  'bg-violet-500',
  indigo:  'bg-indigo-500',
  teal:    'bg-teal-500',
  gray:    'bg-gray-400',
}

export function Badge({
  variant = 'gray',
  size = 'sm',
  dot = false,
  pulse = false,
  children,
}: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center gap-1.5 font-semibold border rounded-full
        ${size === 'sm' ? 'text-xs px-3 py-1' : 'text-[13px] px-3.5 py-1'}
        ${variantStyles[variant]}
      `}
    >
      {dot && (
        <span
          className={`
            w-2 h-2 rounded-full flex-shrink-0
            ${dotColors[variant]}
            ${pulse ? 'animate-pulse' : ''}
          `}
        />
      )}
      {children}
    </span>
  )
}

export default Badge
