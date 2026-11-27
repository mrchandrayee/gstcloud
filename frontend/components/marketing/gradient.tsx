import React from 'react'
import clsx from 'clsx'

export function Gradient({
  className,
  ...props
}: React.ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      {...props}
      className={clsx(
        className,
        'bg-linear-115 from-[#fff1be] from-28% via-[#ee87cb] via-70% to-[#b060ff] dark:from-[#382800] dark:via-[#6e1e55] dark:to-[#43147a]',
      )}
    />
  )
}

export function GradientBackground() {
  return (
    <div className="relative mx-auto max-w-7xl overflow-hidden pointer-events-none">
      <div
        className={clsx(
          'absolute -top-44 -right-60 h-60 w-[36rem] transform-gpu md:right-0',
          'bg-linear-115 from-[#fff1be] from-28% via-[#ee87cb] via-70% to-[#b060ff]',
          'dark:from-[#382800] dark:via-[#6e1e55] dark:to-[#43147a]',
          'rotate-[-10deg] rounded-full blur-3xl opacity-60 dark:opacity-40',
        )}
      />
    </div>
  )
}
