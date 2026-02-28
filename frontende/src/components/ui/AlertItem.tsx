import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faTriangleExclamation,
  faBolt,
  faCircleInfo,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import React from 'react'

interface AlertItemProps {
  severity: 'critical' | 'warning' | 'info'
  icon?: React.ReactNode
  title: string
  description?: string
  time?: string
  onDismiss?: () => void
}

const severityStyles = {
  critical: {
    wrap:  'bg-rose-50 border-rose-200',
    icon:  'bg-rose-100 text-rose-600',
    title: 'text-rose-800',
    desc:  'text-rose-600',
    time:  'text-rose-500',
  },
  warning: {
    wrap:  'bg-amber-50 border-amber-200',
    icon:  'bg-amber-100 text-amber-600',
    title: 'text-amber-800',
    desc:  'text-amber-600',
    time:  'text-amber-500',
  },
  info: {
    wrap:  'bg-sky-50 border-sky-200',
    icon:  'bg-sky-100 text-sky-600',
    title: 'text-sky-800',
    desc:  'text-sky-600',
    time:  'text-sky-500',
  },
}

const defaultIcons = {
  critical: faTriangleExclamation,
  warning:  faBolt,
  info:     faCircleInfo,
}

export function AlertItem({
  severity,
  icon,
  title,
  description,
  time,
  onDismiss,
}: AlertItemProps) {
  const s = severityStyles[severity]

  return (
    <div className={`
      flex items-start gap-4 px-5 py-4 rounded-xl border
      transition-all duration-200 ${s.wrap}
    `}>
      <div className={`
        w-9 h-9 rounded-lg flex items-center justify-center
        text-sm flex-shrink-0 ${s.icon}
      `}>
        {icon ?? <FontAwesomeIcon icon={defaultIcons[severity]} />}
      </div>
      <div className="flex-1 min-w-0">
        <div className={`text-[13px] font-bold leading-snug ${s.title}`}>
          {title}
        </div>
        {description && (
          <div className={`text-xs mt-1 leading-relaxed ${s.desc}`}>
            {description}
          </div>
        )}
      </div>
      <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
        {time && (
          <span className={`text-[11px] font-semibold ${s.time}`}>
            {time}
          </span>
        )}
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-[#9CA3AF] hover:text-[#374151] transition-colors"
          >
            <FontAwesomeIcon icon={faXmark} className="text-sm" />
          </button>
        )}
      </div>
    </div>
  )
}
