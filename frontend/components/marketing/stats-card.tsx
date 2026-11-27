import React from 'react'
import clsx from 'clsx'

export interface StatItem {
  name: string
  value: string
  change?: string
  changeType?: 'positive' | 'negative' | 'neutral'
  description?: string
}

export function StatsGrid({
  stats,
  className,
}: {
  stats: StatItem[]
  className?: string
}) {
  return (
    <dl
      className={clsx(
        'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4',
        className,
      )}
    >
      {stats.map((stat) => (
        <div
          key={stat.name}
          className="flex flex-col justify-between rounded-2xl border border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 p-6 backdrop-blur-sm shadow-xs transition hover:border-gray-300 dark:hover:border-gray-700"
        >
          <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
            {stat.name}
          </dt>
          <dd className="mt-2 flex items-baseline justify-between gap-x-2">
            <span className="text-3xl font-semibold tracking-tight text-gray-900 dark:text-white">
              {stat.value}
            </span>
            {stat.change && (
              <span
                className={clsx(
                  stat.changeType === 'positive'
                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50'
                    : stat.changeType === 'negative'
                    ? 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50'
                    : 'text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800',
                  'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
                )}
              >
                {stat.change}
              </span>
            )}
          </dd>
          {stat.description && (
            <dd className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {stat.description}
            </dd>
          )}
        </div>
      ))}
    </dl>
  )
}
