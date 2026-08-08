import { useState } from 'react'
import { UserRound } from 'lucide-react'

export default function SmartImage({ src, alt, initials = 'NR', className = '' }) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-deepblue via-purple to-navy text-white ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="font-display text-4xl font-bold tracking-widest">
          {initials}
        </span>
        <span className="flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-slate-200">
          <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
          Profile
        </span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  )
}
