import React from 'react'

interface CardProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
  noPadding?: boolean
}

interface CardHeaderProps {
  title: React.ReactNode
  icon?: React.ReactNode
  iconBg?: string
  action?: React.ReactNode
}

interface CardBodyProps {
  children: React.ReactNode
  className?: string
}

export function Card({ children, className = '', hover = true }: CardProps) {
  return (
    <div className={`
      bg-white border border-[#E2E8F0]
      rounded-2xl overflow-hidden
      shadow-[0_1px_8px_rgba(0,0,0,0.05)]
      transition-all duration-200
      ${hover ? 'hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(0,0,0,0.08)] hover:border-[#CBD5E1]' : ''}
      ${className}
    `}>
      {children}
    </div>
  )
}

export function CardHeader({ title, icon, iconBg = 'bg-indigo-100', action }: CardHeaderProps) {
  return (
    <div className="
      flex items-center justify-between gap-4
      px-6 py-4
      border-b border-[#E2E8F0]
      bg-[#F8FAFC]
    ">
      <div className="flex items-center gap-3 min-w-0">
        {icon && (
          <div className={`
            w-8 h-8 rounded-lg flex items-center justify-center
            flex-shrink-0 text-xs ${iconBg}
          `}>
            {icon}
          </div>
        )}
        <span className="text-[14px] font-bold text-[#1E293B] truncate">{title}</span>
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  )
}

export function CardBody({ children, className = '' }: CardBodyProps) {
  return (
    <div className={`p-6 ${className}`}>
      {children}
    </div>
  )
}

export default Card
