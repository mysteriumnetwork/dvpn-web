/**
 * Copyright (c) 2022 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { HTMLAttributes } from 'react'
import { twMerge } from 'tailwind-merge'

/**
 * Ring spinner: a faint track with a pink arc. Size it with className (e.g. `size-[30px]`);
 * recolor with `border-<track>` followed by `border-t-<arc>`.
 */
export const CircularSpinner = ({ className, ...rest }: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={twMerge('animate-spin rounded-full border-[6px] border-black/20 border-t-primary', className)}
    {...rest}
  />
)
