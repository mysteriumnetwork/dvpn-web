/**
 * Copyright (c) 2022 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { twMerge } from 'tailwind-merge'

interface Props {
  current: number
  showStep?: boolean
}

const STEPS = ['Select payment method', 'Payment', 'Set withdrawal address']

export const BreadCrumbs = ({ current, showStep }: Props) => {
  return (
    <div className="flex w-full justify-center gap-4">
      {STEPS.map((step, index) => {
        const active = index === current
        return (
          <div
            key={`step-${index}`}
            className={twMerge(
              'flex items-center gap-2.5 text-[18px]',
              active ? 'font-bold text-primary' : 'font-normal text-purple-300',
            )}
          >
            <div
              className={twMerge(
                'flex size-10 shrink-0 items-center justify-center rounded-full text-[18px] font-semibold leading-[35px] text-white',
                active ? 'bg-primary' : 'bg-purple-300',
              )}
            >
              {index + 1}
            </div>
            {showStep && step}
            {index !== STEPS.length - 1 && (
              <div className="flex items-center gap-5">
                <div className="rounded-full border-2 border-primaryLight" />
                <div className="rounded-full border-2 border-primaryLight" />
                <div className="rounded-full border-2 border-primaryLight" />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
