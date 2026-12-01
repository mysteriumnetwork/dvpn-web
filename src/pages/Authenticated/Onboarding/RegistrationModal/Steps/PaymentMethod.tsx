/**
 * Copyright (c) 2022 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { Button } from '../../../../../components/Buttons/Button'
import { useEffect, useState } from 'react'
import { findUnfinishedOrder, gatewayDescriptor, SUPPORTED_GATEWAYS } from '../gateways'
import { RegistrationStepProps } from '../types'
import { Option } from '../../../../../types/common'
import BigNumber from 'bignumber.js'
import { useAppSelector } from '../../../../../commons/hooks'
import { myst } from '../../../../../commons/mysts'
import { selectors } from '../../../../../redux/selectors'
import { PaymentOrder } from 'mysterium-vpn-js'
import { tequila } from '../../../../../api/tequila'
import errors from '../../../../../commons/errors'
import { UnfinishedOrderNote } from './Gateways/Components/UnfinishedOrderNote'

const { api } = tequila

const PaymentMethod = ({ setLoading, selectGateway, next, allGateways }: RegistrationStepProps) => {
  const minimalAmountEther = myst
    .toEtherBig(useAppSelector(selectors.minimumRegistrationAmountWei))
    .dp(2, BigNumber.ROUND_UP)
    .toString()
  const DIRECT_GATEWAY_OPTION: Option = {
    value: 'direct',
    label: gatewayDescriptor('direct').summary(minimalAmountEther),
  }
  const [availableGatewayOptions, setAvailableGatewayOptions] = useState<Option[]>([])
  const identity = useAppSelector(selectors.currentIdentity)
  const [unfinishedOrder, setUnfinishedOrder] = useState<PaymentOrder>()

  // An unfinished card/PayPal order blocks paying with the other gateway
  useEffect(() => {
    ;(async () => {
      try {
        setLoading(true)
        const available = allGateways.map((g) => g.name)
        setUnfinishedOrder(findUnfinishedOrder(await api.payment.orders(identity.id), available))
      } catch (err: any) {
        errors.parseToastError(err)
      } finally {
        setLoading(false)
      }
    })()
  }, [identity.id, allGateways])

  const isBlocked = (gateway: string) =>
    unfinishedOrder !== undefined &&
    gatewayDescriptor(gateway).component === 'Gateway' &&
    gateway !== unfinishedOrder.gatewayName

  useEffect(() => {
    const orderedSupportedGateways = Array.from(SUPPORTED_GATEWAYS.keys())
      .filter((key) => allGateways.find((ag) => ag.name === key))
      .map<Option>((key) => ({ value: key, label: gatewayDescriptor(key).summary() }))

    setAvailableGatewayOptions([DIRECT_GATEWAY_OPTION, ...orderedSupportedGateways])
  }, [allGateways])

  const handleSelect = (value: string) => {
    selectGateway(value)
    next()
  }

  return (
    <div className="flex w-full min-w-0 flex-col max-md:items-center">
      <div className="text-[32px] font-semibold text-purple-500 max-md:text-center max-md:text-[24px]">
        Select payment method
      </div>
      <div className="mt-[30px] text-[12px] leading-[22px] text-purple-800 max-md:mt-4 max-md:text-center">
        To register your node on blockchain you can either transfer required amount of MYST or pay 1 USD.
      </div>
      {unfinishedOrder && (
        <UnfinishedOrderNote gatewayName={unfinishedOrder.gatewayName} className="mt-4 w-full max-w-[480px]" />
      )}
      <div className="mt-6 flex w-full max-w-[480px] flex-col gap-2.5">
        {availableGatewayOptions.map((o) => (
          <Button
            key={o.value}
            variant="primary-outlined"
            size="sm"
            fluid
            className="h-auto min-h-[42px] whitespace-normal py-2 text-center"
            label={o.label}
            disabled={isBlocked(o.value as string)}
            onClick={() => handleSelect(o.value as string)}
          />
        ))}
      </div>
    </div>
  )
}

export default PaymentMethod
