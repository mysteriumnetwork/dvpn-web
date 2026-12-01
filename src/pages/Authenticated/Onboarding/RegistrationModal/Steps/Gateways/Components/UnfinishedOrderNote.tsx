/**
 * Copyright (c) 2026 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { twMerge } from 'tailwind-merge'
import { gatewayDescriptor } from '../../../gateways'

type Props = {
  gatewayName: string
  className?: string
}

export const UnfinishedOrderNote = ({ gatewayName, className }: Props) => {
  const name = gatewayDescriptor(gatewayName).paymentName ?? gatewayName
  return (
    <div className={twMerge('rounded-lg bg-pink-125 px-4 py-3 text-[12px] leading-[18px] text-light-main', className)}>
      You have an unfinished {name} payment. Finish it with {name}, or deposit MYST instead. Another card or PayPal
      payment can't be started until it's done.
    </div>
  )
}
