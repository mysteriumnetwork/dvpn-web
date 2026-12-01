/**
 * Copyright (c) 2022 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { AnchorHTMLAttributes } from 'react'
import { Link as RLink, LinkProps } from 'react-router-dom'
import { twMerge } from 'tailwind-merge'

const LINK_CLASSES = 'font-medium text-primary no-underline hover:underline'

export const Link = ({ className, children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) => (
  <a className={twMerge(LINK_CLASSES, className)} {...rest}>
    {children}
  </a>
)

export const InternalLink = ({ className, ...rest }: LinkProps) => (
  <RLink className={twMerge(LINK_CLASSES, className)} {...rest} />
)
