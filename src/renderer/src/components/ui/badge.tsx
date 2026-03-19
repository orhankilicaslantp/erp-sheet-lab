import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../utils/cn'

/* Ucuz ekran için dolu renkler — şeffaflık/opacity KULLANILMADI */
const badgeVariants = cva(
  'inline-flex items-center rounded-lg px-3 py-1 text-xs font-black uppercase tracking-wide',
  {
    variants: {
      variant: {
        default: 'bg-blue-600 text-white',
        secondary: 'bg-[#333] text-white',
        destructive: 'bg-red-600 text-white',
        outline: 'border-2 border-[#444] text-white',
        /* Dolu status renkleri */
        ok: 'bg-green-600 text-white',
        warning: 'bg-amber-500 text-black',
        error: 'bg-red-600 text-white'
      }
    },
    defaultVariants: { variant: 'default' }
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
