/**
 * Copyright (c) 2022 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import React, { ComponentType, LazyExoticComponent, Suspense, useEffect, useState } from 'react'
import { RegistrationPaymentResponse, Tokens } from 'mysterium-vpn-js'
import { tequila } from '../../../../../api/tequila'
import errors from '../../../../../commons/errors'
import { GatewayProps } from './Gateways/types'
import { RegistrationStepProps } from '../types'
import { gatewayDescriptor } from '../gateways'
import { useAppSelector } from '../../../../../commons/hooks'
import { selectors } from '../../../../../redux/selectors'
import { feez } from '../../../../../commons/fees'
import { myst } from '../../../../../commons/mysts'
import BigNumber from 'bignumber.js'

const { api } = tequila

const GATEWAY_COMPONENTS: Record<string, LazyExoticComponent<ComponentType<GatewayProps>>> = {
  Direct: React.lazy(() => import('./Gateways/Direct')),
  Gateway: React.lazy(() => import('./Gateways/Gateway')),
  Empty: React.lazy(() => import('./Gateways/Empty')),
}

const isPaid = (balance: Tokens, registrationPayment: RegistrationPaymentResponse, feeEther: string): boolean =>
  myst.toEtherBig(balance.wei).gte(feeEther) || registrationPayment.paid

const Payment = ({ gateway, allGateways, back, next, selectGateway }: RegistrationStepProps) => {
  const identity = useAppSelector(selectors.currentIdentity)
  const fees = useAppSelector(selectors.fees)
  const {
    current: { registration },
  } = fees

  const isEmptyFees = feez.isEmpty(fees)

  const minimalAmountEther = myst
    .toEtherBig(useAppSelector(selectors.minimumRegistrationAmountWei))
    .dp(2, BigNumber.ROUND_UP)

  const [registrationPayment, setRegistrationPayment] = useState<RegistrationPaymentResponse>({ paid: false })
  const [isCheckingPayment, setIsCheckingPayment] = useState(true)

  const Gateway = GATEWAY_COMPONENTS[gatewayDescriptor(gateway).component] ?? GATEWAY_COMPONENTS.Empty

  useEffect(() => {
    const skipIfPaid = async () => {
      try {
        const [registrationPayment] = await Promise.all([
          api.payment.registrationPayment(identity.id),
          api.identityBalanceRefresh(identity.id),
        ])
        if (!isEmptyFees && isPaid(identity.balanceTokens, registrationPayment, registration.ether)) {
          next()
        }
      } catch (err: any) {
        errors.parseToastError(err)
      } finally {
        setIsCheckingPayment(false)
      }
    }
    skipIfPaid()
  }, [])

  const refreshPaymentStatus = async () => {
    await api.payment.registrationPayment(identity.id).then((r) => setRegistrationPayment(r))
    await api.identityBalanceRefresh(identity.id)
  }

  const isRegistrationPaymentReceived =
    myst.toEtherBig(identity.balanceTokens.wei).gte(registration.ether) || registrationPayment.paid

  useEffect(() => {
    refreshPaymentStatus()
    const interval = setInterval(() => {
      if (isRegistrationPaymentReceived) {
        return
      }
      refreshPaymentStatus()
    }, 5 * 1000)
    return () => clearInterval(interval)
  }, [isRegistrationPaymentReceived])

  const gatewayProps: GatewayProps = {
    gateway: allGateways.find((gw) => gw.name === gateway)!,
    payments: {
      isCompleted: isRegistrationPaymentReceived,
      isLoading: isCheckingPayment,
      amountRequiredWei: myst.toWeiBig(minimalAmountEther),
    },
    back,
    next,
    selectGateway,
    availableGateways: allGateways.map((gw) => gw.name),
  }

  return (
    <div className="flex w-full min-w-0 flex-col">
      <Suspense>
        <Gateway key={gateway} {...gatewayProps} />
      </Suspense>
    </div>
  )
}

export default Payment
