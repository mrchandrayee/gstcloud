'use client'

import React, { useState } from 'react'
import clsx from 'clsx'

export interface PricingTier {
  name: string
  id: string
  href: string
  price: { monthly: string; annually: string }
  description: string
  features: string[]
  mostPopular?: boolean
  ctaText?: string
}

export function PricingSection({
  title = 'Flexible, Transparent Pricing',
  subtitle = 'Choose the plan that fits your business scale. No hidden fees.',
  tiers,
  className,
}: {
  title?: string
  subtitle?: string
  tiers: PricingTier[]
  className?: string
}) {
  const [frequency, setFrequency] = useState<'monthly' | 'annually'>('monthly')

  return (
    <div className={clsx('py-12 sm:py-16', className)}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
            {title}
          </h2>
          <p className="mt-4 text-base sm:text-lg text-gray-600 dark:text-gray-300">
            {subtitle}
          </p>

          <div className="mt-8 flex justify-center">
            <div className="grid grid-cols-2 gap-x-1 rounded-full p-1 text-center text-xs font-semibold leading-5 ring-1 ring-inset ring-gray-200 dark:ring-gray-700 bg-gray-100/80 dark:bg-gray-800/80">
              <button
                type="button"
                onClick={() => setFrequency('monthly')}
                className={clsx(
                  frequency === 'monthly'
                    ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-xs'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white',
                  'cursor-pointer rounded-full px-3 py-1.5 transition-all',
                )}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setFrequency('annually')}
                className={clsx(
                  frequency === 'annually'
                    ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-xs'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white',
                  'cursor-pointer rounded-full px-3 py-1.5 transition-all',
                )}
              >
                Annual <span className="text-emerald-600 dark:text-emerald-400">(Save 20%)</span>
              </button>
            </div>
          </div>
        </div>

        <div className="isolate mx-auto mt-12 grid max-w-md grid-cols-1 gap-8 lg:mx-0 lg:max-w-none lg:grid-cols-3">
          {tiers.map((tier) => (
            <div
              key={tier.id}
              className={clsx(
                tier.mostPopular
                  ? 'ring-2 ring-emerald-500 dark:ring-emerald-400 shadow-xl'
                  : 'ring-1 ring-gray-200 dark:ring-gray-800',
                'rounded-3xl p-8 xl:p-10 bg-white dark:bg-gray-900 flex flex-col justify-between transition-all duration-300 hover:shadow-lg',
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-x-4">
                  <h3 className="text-lg font-semibold leading-8 text-gray-900 dark:text-white">
                    {tier.name}
                  </h3>
                  {tier.mostPopular && (
                    <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 text-xs font-semibold leading-5 text-emerald-600 dark:text-emerald-400">
                      Most popular
                    </span>
                  )}
                </div>
                <p className="mt-4 text-sm leading-6 text-gray-600 dark:text-gray-300">
                  {tier.description}
                </p>
                <p className="mt-6 flex items-baseline gap-x-1">
                  <span className="text-3xl sm:text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
                    {tier.price[frequency]}
                  </span>
                  <span className="text-sm font-semibold leading-6 text-gray-600 dark:text-gray-400">
                    /{frequency === 'monthly' ? 'mo' : 'yr'}
                  </span>
                </p>
                <ul
                  role="list"
                  className="mt-8 space-y-3 text-sm leading-6 text-gray-600 dark:text-gray-300"
                >
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex gap-x-3 items-center">
                      <svg
                        className="h-5 w-5 flex-none text-emerald-600 dark:text-emerald-400"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z"
                          clipRule="evenodd"
                        />
                      </svg>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href={tier.href}
                className={clsx(
                  tier.mostPopular
                    ? 'bg-emerald-600 text-white shadow-xs hover:bg-emerald-500'
                    : 'text-emerald-600 dark:text-emerald-400 ring-1 ring-inset ring-emerald-200 dark:ring-emerald-800 hover:ring-emerald-300 dark:hover:ring-emerald-700',
                  'mt-8 block rounded-xl px-3.5 py-2.5 text-center text-sm font-semibold leading-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 transition-colors',
                )}
              >
                {tier.ctaText || 'Get started'}
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
