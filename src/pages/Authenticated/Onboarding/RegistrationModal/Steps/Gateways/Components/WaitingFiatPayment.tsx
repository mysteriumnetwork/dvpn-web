/**
 * Copyright (c) 2022 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { CircularSpinner } from '../../../../../../../components/CircularSpinner/CircularSpinner'
import { ReactComponent as Icon } from '../../../../../../../assets/images/check.svg'
import { Button } from '../../../../../../../components/Buttons/Button'
import { gatewayDescriptor } from '../../../gateways'

interface WaitingPaymentProps {
  isCompleted: boolean
  handlePayNow: () => Promise<void>
  visible: boolean
  gatewayName: string
  retryLoading?: boolean
}

const PaymentInProgress = ({
  gatewayName,
  onReopen,
  loading,
}: {
  gatewayName: string
  onReopen: () => void
  loading?: boolean
}) => {
  const name = gatewayDescriptor(gatewayName).paymentName ?? gatewayName
  return (
    <div className="flex w-full flex-col gap-3 rounded-lg border border-primary bg-pink-125 px-4 py-3 text-light-main">
      <div className="flex justify-between">
        <div className="text-[14px] font-bold text-primary">Payment in progress</div>
        <CircularSpinner className="size-5 min-w-5" />
      </div>
      <div className="text-[12px] leading-[18px]">
        Complete the payment in the {name} window that opened. Closed it or ran into a problem? Reopen it and try again.
      </div>
      <Button label={`Reopen ${name} payment`} variant="primary" size="sm" fluid loading={loading} onClick={onReopen} />
    </div>
  )
}

const WAITING_CLASSES =
  'flex items-center justify-center text-center text-light-main gap-[5px] max-md:mt-2.5 max-md:min-h-5 max-md:text-[12px] max-md:font-medium'

export const WaitingFiatPayment = ({
  isCompleted,
  visible,
  handlePayNow,
  gatewayName,
  retryLoading,
}: WaitingPaymentProps) => {
  if (visible) {
    return <></>
  }

  return isCompleted ? (
    <div className={`${WAITING_CLASSES} text-green-550`}>
      <Icon className="[&_#outer]:fill-green-550" />
      Payment successful!
    </div>
  ) : (
    <div className="flex w-full flex-col items-start justify-center gap-2.5 max-md:mt-2.5">
      <PaymentInProgress gatewayName={gatewayName} onReopen={handlePayNow} loading={retryLoading} />
    </div>
  )
}
