import React from 'react'

interface BannerProps {
  icon: React.ReactNode
  title: React.ReactNode
  subtitle: React.ReactNode
  stat?: { value: React.ReactNode; label: string }
  gradient?: string
  action?: React.ReactNode
}

export function Banner({
  icon,
  title,
  subtitle,
  stat,
  gradient = 'from-indigo-600 via-violet-600 to-purple-700',
  action,
}: BannerProps) {
  return (
    <div className={`
      relative rounded-2xl overflow-hidden
      bg-gradient-to-br ${gradient}
      shadow-[0_4px_24px_rgba(79,110,247,0.2)]
    `}>
      {/* Décors */}
      <div className="absolute -right-8 -top-8 w-40 h-40 bg-white/[0.05] rounded-full pointer-events-none" />
      <div className="absolute left-1/2 -bottom-8 w-32 h-32 bg-white/[0.04] rounded-full pointer-events-none" />

      <div className="relative flex items-center gap-6 px-8 py-6 z-10">
        {/* Icône */}
        <div className="
          w-14 h-14 rounded-2xl
          bg-white/20 border border-white/25
          flex items-center justify-center
          text-xl text-white flex-shrink-0
          shadow-lg
        ">
          {icon}
        </div>

        {/* Texte */}
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-black text-white tracking-tight mb-1 leading-tight">
            {title}
          </h1>
          <p className="text-[13px] text-white/80 font-medium leading-relaxed line-clamp-2">
            {subtitle}
          </p>
        </div>

        {/* Action */}
        {action && (
          <div className="flex-shrink-0 z-10">{action}</div>
        )}

        {/* Stat */}
        {stat && (
          <div className="text-right flex-shrink-0 z-10 min-w-[100px]">
            <div className="text-3xl font-black text-white tracking-tight leading-none">
              {stat.value}
            </div>
            <div className="text-[12px] text-white/70 font-semibold mt-1">
              {stat.label}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Banner
