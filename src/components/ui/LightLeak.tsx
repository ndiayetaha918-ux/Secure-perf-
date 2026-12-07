import { cn } from '@/lib/cn'

/*
 * A light leak: warm white light falling in from the top edge, with a faint
 * aurora fringe, as on film. It is drawn once with gradients (no blur filter, no
 * blend mode, which would force extra compositing under a tilted card),
 * so moving it only costs a compositor transform. `on` lets it pour down; off,
 * it withdraws toward the top and dims.
 */
export function LightLeak({
  on,
  className,
  x = 72,
  rest = 0.32,
}: {
  on: boolean
  className?: string
  /** where it enters, in % of the width */
  x?: number
  /** how much remains when it is off */
  rest?: number
}) {
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 origin-top transition-[opacity,transform] duration-[1400ms] ease-[var(--ease-out-expo)]',
        className,
      )}
      style={{
        opacity: on ? 1 : rest,
        transform: on ? 'translateY(0) scaleY(1)' : 'translateY(-18%) scaleY(0.62)',
        background: [
          // the white core, entering at the top and stretching down
          `radial-gradient(26% 78% at ${x}% -6%, rgb(255 247 236 / 0.2), rgb(255 247 236 / 0.06) 45%, transparent 72%)`,
          // aurora fringes on either side of it
          `radial-gradient(18% 60% at ${x - 12}% 4%, rgb(255 122 89 / 0.13), transparent 70%)`,
          `radial-gradient(16% 55% at ${x + 11}% 10%, rgb(95 180 255 / 0.11), transparent 70%)`,
          `radial-gradient(22% 70% at ${x - 4}% 38%, rgb(155 134 255 / 0.07), transparent 72%)`,
          `radial-gradient(30% 50% at ${x + 4}% 100%, rgb(255 197 107 / 0.05), transparent 70%)`,
        ].join(', '),
      }}
    />
  )
}
