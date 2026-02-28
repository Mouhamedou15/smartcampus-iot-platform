// ============================================================
// LOADING SPINNER — Indicateur de chargement
// ============================================================

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  text?: string
  fullPage?: boolean
}

const sizeStyles = {
  sm: 'w-4 h-4 border-2',
  md: 'w-8 h-8 border-2',
  lg: 'w-12 h-12 border-3',
}

export function LoadingSpinner({
  size = 'md',
  text,
  fullPage = false,
}: LoadingSpinnerProps) {
  const spinner = (
    <div className="flex flex-col items-center gap-3">
      <div
        className={`
          rounded-full border-indigo-200 border-t-indigo-600
          animate-spin
          ${sizeStyles[size]}
        `}
      />
      {text && (
        <p className="text-sm text-[#6B7280] font-medium">{text}</p>
      )}
    </div>
  )

  if (fullPage) {
    return (
      <div className="flex items-center justify-center h-full min-h-[300px]">
        {spinner}
      </div>
    )
  }

  return spinner
}

export default LoadingSpinner
