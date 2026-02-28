import React from 'react'

interface KpiCardProps {
  icon: React.ReactNode
  value: string | number
  label: string
  footer?: React.ReactNode
  accent?: 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky' | 'violet' | 'teal' | 'gray'
  loading?: boolean
}

const accentStyles: Record<string, {
  bar: string
  icon: string
  value: string
  glow: string
}> = {
  indigo:  { bar: 'from-indigo-500 to-violet-500',   icon: 'bg-indigo-100 text-indigo-600',   value: 'text-indigo-700',  glow: 'shadow-indigo-500/10' },
  emerald: { bar: 'from-emerald-500 to-teal-500',    icon: 'bg-emerald-100 text-emerald-600', value: 'text-emerald-700', glow: 'shadow-emerald-500/10' },
  amber:   { bar: 'from-amber-500 to-orange-500',    icon: 'bg-amber-100 text-amber-600',     value: 'text-amber-700',   glow: 'shadow-amber-500/10' },
  rose:    { bar: 'from-rose-500 to-pink-500',       icon: 'bg-rose-100 text-rose-600',       value: 'text-rose-700',    glow: 'shadow-rose-500/10' },
  sky:     { bar: 'from-sky-500 to-cyan-500',        icon: 'bg-sky-100 text-sky-600',         value: 'text-sky-700',     glow: 'shadow-sky-500/10' },
  violet:  { bar: 'from-violet-500 to-purple-500',   icon: 'bg-violet-100 text-violet-600',   value: 'text-violet-700',  glow: 'shadow-violet-500/10' },
  teal:    { bar: 'from-teal-500 to-emerald-500',    icon: 'bg-teal-100 text-teal-600',       value: 'text-teal-700',    glow: 'shadow-teal-500/10' },
  gray:    { bar: 'from-sky-400 to-cyan-500',        icon: 'bg-gray-100 text-gray-500',       value: 'text-gray-600',    glow: 'shadow-gray-500/10' },
}

export function KpiCard({ icon, value, label, footer, accent = 'indigo', loading = false }: KpiCardProps) {
  const a = accentStyles[accent] ?? accentStyles.indigo

  return (
    <div className={`
      relative bg-white rounded-2xl overflow-hidden
      border border-[#E2E8F0]
      shadow-[0_2px_12px_rgba(0,0,0,0.05)]
      hover:-translate-y-0.5
      hover:shadow-[0_6px_24px_rgba(0,0,0,0.09)]
      hover:border-[#CBD5E1]
      transition-all duration-200
      ${a.glow}
    `}>
      {/* Barre couleur top */}
      <div className={`absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r ${a.bar}`} />

      <div className="px-6 pt-6 pb-5">
        {/* Icône */}
        <div className={`
          w-10 h-10 rounded-xl flex items-center justify-center
          mb-4 text-base flex-shrink-0 ${a.icon}
        `}>
          {icon}
        </div>

        {/* Valeur principale */}
        {loading ? (
          <div className="h-9 w-20 skeleton mb-2" />
        ) : (
          <div className={`
            text-3xl font-black tracking-tight leading-none mb-2
            ${a.value}
          `}>
            {value}
          </div>
        )}

        {/* Label */}
        <div className="text-[12.5px] font-semibold text-[#64748B] mb-3 leading-snug">
          {label}
        </div>

        {/* Footer */}
        {footer && (
          <div className="text-[11.5px] font-medium text-[#94A3B8] flex items-center gap-1.5 border-t border-[#F1F5F9] pt-3 mt-1">
            {footer}
          </div>
        )}
      </div>

      {/* Glow décoratif */}
      <div className={`
        absolute -bottom-8 -right-8 w-20 h-20 rounded-full
        blur-2xl opacity-[0.08] bg-gradient-to-br ${a.bar}
      `} />
    </div>
  )
}

export default KpiCard
