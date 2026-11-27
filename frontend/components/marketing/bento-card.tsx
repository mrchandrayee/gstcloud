import React from 'react'
import clsx from 'clsx'

export function BentoCard({
  dark = false,
  className = '',
  eyebrow,
  title,
  description,
  graphic,
  fade = [],
}: {
  dark?: boolean
  className?: string
  eyebrow?: React.ReactNode
  title: React.ReactNode
  description: React.ReactNode
  graphic?: React.ReactNode
  fade?: ('top' | 'bottom')[]
}) {
  return (
    <div
      data-dark={dark ? 'true' : undefined}
      className={clsx(
        className,
        'group relative flex flex-col overflow-hidden rounded-2xl',
        'bg-white dark:bg-gray-900 ring-1 shadow-xs ring-black/5 dark:ring-white/10',
        'transition-all duration-300 hover:shadow-md hover:ring-black/10 dark:hover:ring-white/20',
        'data-dark:bg-gray-900 data-dark:ring-white/15',
      )}
    >
      {graphic && (
        <div className="relative h-64 sm:h-80 shrink-0 overflow-hidden">
          {graphic}
          {fade.includes('top') && (
            <div className="absolute inset-0 bg-linear-to-b from-white to-50% dark:from-gray-900" />
          )}
          {fade.includes('bottom') && (
            <div className="absolute inset-0 bg-linear-to-t from-white to-50% dark:from-gray-900" />
          )}
        </div>
      )}
      <div className="relative p-6 sm:p-8">
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
            {eyebrow}
          </p>
        )}
        <h3 className="mt-2 text-xl sm:text-2xl font-semibold tracking-tight text-gray-950 dark:text-white">
          {title}
        </h3>
        <p className="mt-2 text-sm sm:text-base leading-relaxed text-gray-600 dark:text-gray-300">
          {description}
        </p>
      </div>
    </div>
  )
}
