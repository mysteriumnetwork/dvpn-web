/**
 * Copyright (c) 2022 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import React from 'react'
import { QRCode } from 'react-qr-svg'
import { currentCurrency } from '../../../../../../commons/currency'
import { myst } from '../../../../../../commons/mysts'
import { selectors } from '../../../../../../redux/selectors'
import { GatewayProps } from './types'
import { useAppSelector } from '../../../../../../commons/hooks'
import { Button } from '../../../../../../components/Buttons/Button'
import Spinner from '../../../../../../components/Spinner/Spinner'
import { gatewayDescriptor } from '../../gateways'
import CopyToClipboard from '../../../../../../components/CopyToClipboard/CopyToClipboard'
import { PAYOUT_GUIDE } from '../../../../../../constants/urls'
import { Link } from '../../../../../../components/Common/Link'
import { StepLoading } from './Components/StepLoading'

const Direct = ({ back, next, payments: { amountRequiredWei, isLoading } }: GatewayProps) => {
  const { channelAddress, balanceTokens } = useAppSelector(selectors.currentIdentity)
  const isRegistrationFeeReceived = myst.toWeiBig(balanceTokens.wei).gte(amountRequiredWei)

  if (isLoading) {
    return <StepLoading />
  }

  return (
    <div className="flex size-full min-w-0 flex-col justify-between">
      <div className="flex text-[32px] font-semibold text-light-secondary max-md:justify-center max-md:text-[24px]">
        {gatewayDescriptor('direct').title}
      </div>
      <div className="mt-[30px] text-[14px] leading-[22px] text-light-main max-md:mt-[5px]">
        Send no less than {myst.display(amountRequiredWei, { fractions: 2 })} to the address below.
        <br />
        Important: only Polygon blockchain {currentCurrency()} is supported!
        <br />
        <Link href={PAYOUT_GUIDE} target="_blank" rel="noreferrer">
          Don't have any MYST? Read here how to get it.
        </Link>
      </div>
      <div className="mt-6 flex size-full flex-col items-center max-md:mt-[5px]">
        <div className="size-[150px] max-md:size-[100px]">
          <QRCode value={channelAddress} />
        </div>
        <div className="mt-2.5 flex max-w-full items-center gap-[5px] text-[14px] font-medium text-primary max-md:mt-[5px]">
          <span className="min-w-0 break-all">{channelAddress}</span>
          <CopyToClipboard text={channelAddress} />
        </div>
      </div>
      {!isRegistrationFeeReceived && (
        <div className="flex min-h-[30px] items-center justify-center gap-[5px] text-center text-light-secondary mt-2.5 max-md:min-h-5 max-md:text-[12px] max-md:font-medium">
          <div className="shrink-0">
            <Spinner size="lg" />
          </div>
          Wait for confirmation (might take couple of minutes)
        </div>
      )}
      <div className="mt-4 flex w-full flex-col items-center justify-center gap-8">
        {next && isRegistrationFeeReceived && <Button label="Next" size="sm" className="rounded-full" onClick={next} />}
        {back && !isRegistrationFeeReceived && (
          <Button onClick={back} variant="primary-outlined" size="sm" label="Back To Payment Method" fluid />
        )}
      </div>
    </div>
  )
}

export default Direct
