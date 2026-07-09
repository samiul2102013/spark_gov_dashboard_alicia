import { cn } from '@/lib/utils'

function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="skeleton"
            className={cn(
                'animate-shimmer rounded-md bg-muted/60',
                'bg-gradient-to-r from-transparent via-white/40 to-transparent dark:via-white/10',
                'bg-[length:200%_100%]',
                className,
            )}
            {...props}
        />
    )
}

export { Skeleton }
