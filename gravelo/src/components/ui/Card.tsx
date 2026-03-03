import { cn } from '@/lib/utils'

interface CardProps {
  className?: string
  children: React.ReactNode
  onClick?: () => void
}

export function Card({ className, children, onClick }: CardProps) {
  if (onClick) {
    return (
      <button
        onClick={onClick}
        className={cn('card text-left w-full cursor-pointer hover:shadow-md active:scale-[0.98] transition-all', className)}
      >
        {children}
      </button>
    )
  }

  return (
    <div className={cn('card', className)}>
      {children}
    </div>
  )
}
