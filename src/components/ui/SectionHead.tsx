import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

/**
 * Every section opens the same way: a large serif title on the left and,
 * when there is one, a short reading line on the right, on the title's baseline.
 */
export function SectionHead({
  id,
  title,
  intro,
  aside,
  className,
}: {
  id: string
  title: ReactNode
  intro?: ReactNode
  aside?: ReactNode
  className?: string
}) {
  return (
    <header className={cn('grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-10', className)}>
      <h2 id={id} className="text-h2 tracking-[-0.03em] lg:col-span-7">
        {title}
      </h2>
      {(intro || aside) && (
        <div className="flex flex-col gap-6 lg:col-span-5 lg:pb-[0.4em]">
          {intro && <p className="max-w-[44ch] text-lead text-muted">{intro}</p>}
          {aside}
        </div>
      )}
    </header>
  )
}
