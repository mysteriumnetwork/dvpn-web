/**
 * Copyright (c) 2022 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { PaymentOrder } from 'mysterium-vpn-js'
import React, { ReactNode, useEffect, useMemo, useState } from 'react'
import { tequila } from '../../../../../../api/tequila'
import location, { stateNames } from '../../../../../../commons/location'
import errors from '../../../../../../commons/errors'
import { selectors } from '../../../../../../redux/selectors'
import { validateAndReturnCheckoutUrl } from './fiat'
import { GatewayProps } from './types'
import { useAppSelector } from '../../../../../../commons/hooks'
import { Button } from '../../../../../../components/Buttons/Button'
import { Select } from '../../../../../../components/Inputs/Select'
import { Option } from '../../../../../../types/common'
import { findUnfinishedOrder, gatewayDescriptor } from '../../gateways'
import gatewaysUtils from './gateways.utils'
import { InvoiceLink } from './Components/InvoiceLink'
import { WaitingFiatPayment } from './Components/WaitingFiatPayment'
import { StepLoading } from './Components/StepLoading'
import { UnfinishedOrderNote } from './Components/UnfinishedOrderNote'

const { parseToastError } = errors
const { countryNames } = location
const { api } = tequila

const SelectField = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="flex w-full flex-col gap-2">
    <span className="text-base font-bold text-blue-850">{label}</span>
    {children}
  </label>
)

const PROJECT_ID = 'mystnodes'

interface State {
  currency: string
  taxCountry: Option
  taxState?: Option
  loading: boolean
  redirected: boolean
  order?: PaymentOrder
  isLoadingPayNow: boolean
  blockingOrder?: PaymentOrder
}

const initialState: State = {
  currency: 'USD',
  taxCountry: { label: '', value: '' },
  loading: true,
  redirected: false,
  isLoadingPayNow: false,
}

const Gateway = ({
  payments: { isCompleted },
  next,
  gateway,
  back,
  selectGateway,
  availableGateways,
}: GatewayProps) => {
  const { name: gatewayName } = gateway

  const identity = useAppSelector(selectors.currentIdentity)

  const [state, setState] = useState<State>(initialState)
  const { taxCountry, taxState, loading, redirected } = state

  const countryOptions = useMemo(() => gatewaysUtils.toOptions(countryNames), [])
  const stateOptions = useMemo(() => gatewaysUtils.toOptions(stateNames['US']), [])

  useEffect(() => {
    ;(async () => {
      try {
        const [location, orders] = await Promise.all([api.location(), api.payment.orders(identity.id)])
        const taxCountry = countryOptions.find((co) => co.value === location.country)
        if (!taxCountry) {
          throw new Error('Current location is unavailable for payment')
        }

        const order = orders.find((o) => o.status === 'new' && o.gatewayName === gatewayName)
        setState((p) => ({
          ...p,
          taxCountry,
          order,
          redirected: order !== undefined,
          // another gateway's unfinished order blocks creating one here
          blockingOrder: order ? undefined : findUnfinishedOrder(orders, availableGateways, gatewayName),
        }))
      } catch (e: any) {
        parseToastError(e)
      }
      setState((p) => ({ ...p, loading: false }))
    })()
  }, [gatewayName])

  const markRedirected = () => setState((p) => ({ ...p, redirected: true }))
  const handleTaxCountryChange = (taxCountry: Option) => setState((p) => ({ ...p, taxCountry }))
  const handleTaxStateChange = (taxState: Option) => setState((p) => ({ ...p, taxState }))

  useEffect(() => {
    if (taxCountry.value === 'US' && !taxState) {
      setState((p) => ({ ...p, taxState: undefined }))
      return
    }

    if (taxCountry.value !== 'US' && taxState) {
      setState((p) => ({ ...p, taxState: undefined }))
      return
    }
  }, [taxCountry.value])

  const handlePayNow = async () => {
    try {
      setState((p) => ({ ...p, isLoadingPayNow: true }))
      if (taxCountry.value === 'US' && !taxState) {
        throw new Error('Please select tax state!')
      }
      const order = await createOrRetrieveOrder()
      const checkoutUrl = validateAndReturnCheckoutUrl(order, gatewayName)
      gatewaysUtils.openInNewTab(checkoutUrl)
      markRedirected()
    } catch (err: any) {
      parseToastError(err)
    } finally {
      setState((p) => ({ ...p, isLoadingPayNow: false }))
    }
  }

  const createOrRetrieveOrder = async () => {
    if (state.order) {
      return state.order
    }

    const country = state.taxCountry.value
    const taxState = state.taxState?.value || ''

    const order = await api.payment.createOrder(identity.id, gatewayName, {
      payCurrency: state.currency,
      country,
      state: taxState,
      projectId: PROJECT_ID,
      amountUsd: '1',
      gatewayCallerData: {},
    })
    setState((p) => ({ ...p, order: order }))
    return order
  }

  const showPayNow = ((): boolean => {
    if (isCompleted) {
      return false
    }

    return !redirected
  })()

  if (loading) {
    return <StepLoading />
  }

  const { title, description, note } = gatewayDescriptor(gatewayName)

  if (state.blockingOrder) {
    const blockingGateway = state.blockingOrder.gatewayName
    return (
      <div className="flex size-full min-w-0 flex-col">
        <div className="flex text-[32px] font-semibold text-purple-500 max-md:text-[24px]">{title}</div>
        <UnfinishedOrderNote gatewayName={blockingGateway} className="mt-[30px] max-md:mt-2.5" />
        <div className="grow" />
        <div className="mt-4 flex flex-col items-center justify-center gap-2.5 max-md:flex-row max-md:flex-wrap max-md:gap-4 max-md:pb-5">
          {selectGateway && (
            <Button
              label={`Continue with ${gatewayDescriptor(blockingGateway).paymentName ?? blockingGateway}`}
              variant="primary"
              size="sm"
              fluid
              onClick={() => selectGateway(blockingGateway)}
            />
          )}
          <Button onClick={back} variant="primary-outlined" size="sm" label="Back To Payment Method" fluid />
        </div>
      </div>
    )
  }

  return (
    <div className="flex size-full min-w-0 flex-col">
      <div className="flex text-[32px] font-semibold text-purple-500 justify-center max-md:text-[24px]">{title}</div>
      <div className="mt-[30px] text-[14px] leading-[22px] text-purple-800 max-md:mt-2.5">{description}</div>
      <div className="mt-5">
        <SelectField label="Country">
          <Select options={countryOptions} value={taxCountry} onChange={(o) => handleTaxCountryChange(o as Option)} />
        </SelectField>
      </div>
      {taxCountry.value === 'US' && (
        <div className="mt-2">
          <SelectField label="State">
            <Select options={stateOptions} value={taxState} onChange={(o) => handleTaxStateChange(o as Option)} />
          </SelectField>
        </div>
      )}
      <div className="mt-2 text-[12px] text-purple-500">{note}</div>
      <div className="grow" />
      <div className="mt-5">
        <WaitingFiatPayment
          handlePayNow={handlePayNow}
          visible={showPayNow}
          isCompleted={isCompleted}
          gatewayName={gatewayName}
          retryLoading={state.isLoadingPayNow}
        />
        <InvoiceLink identity={identity.id} isCompleted={isCompleted} />
      </div>
      <div className="mt-4 flex flex-col items-center justify-center gap-2.5 max-md:flex-row max-md:flex-wrap max-md:gap-4 max-md:pb-5">
        {showPayNow && (
          <Button
            label="Pay 1 USD"
            variant="primary"
            size="sm"
            fluid
            onClick={handlePayNow}
            loading={state.isLoadingPayNow}
          />
        )}
        {isCompleted && <Button label="Next" size="sm" variant="primary" fluid onClick={next} />}
        <Button onClick={back} variant="primary-outlined" size="sm" label="Back To Payment Method" fluid />
      </div>
    </div>
  )
}

export default Gateway
