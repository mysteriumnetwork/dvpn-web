/**
 * Copyright (c) 2022 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { PaymentOrder } from 'mysterium-vpn-js'
import { currentCurrency } from '../../../../commons/currency'
import { ReactComponent as DirectSVG } from '../../../../assets/images/onboarding/direct.svg'
import { ReactComponent as PayPalSVG } from '../../../../assets/images/onboarding/paypal.svg'
import { ReactComponent as StripeSVG } from '../../../../assets/images/onboarding/strip.svg'

export const ILLUSTRATION_CLASSES =
  'h-auto w-[500px] max-w-full max-md:h-[180px] max-md:w-[400px] [&>rect]:fill-white-110'

const Direct = () => <DirectSVG className={ILLUSTRATION_CLASSES} />
const PayPal = () => <PayPalSVG className={ILLUSTRATION_CLASSES} />
const Stripe = () => <StripeSVG className={ILLUSTRATION_CLASSES} />

interface GatewayDescriptor {
  title: string
  description: string
  summary: (value?: string) => string
  component: string
  note?: string
  logo?: any
  paymentName?: string
}

const EMPTY: GatewayDescriptor = {
  summary: () => '',
  title: '',
  description: '',
  component: 'Empty',
}

export const SUPPORTED_GATEWAYS: Map<string, GatewayDescriptor> = new Map<
  'direct' | 'paypal' | 'empty' | 'stripe' | string,
  GatewayDescriptor
>([
  ['empty', EMPTY],
  [
    'direct',
    {
      summary: (value) => `Deposit ${value} ${currentCurrency()} token`,
      title: 'Transfer MYST ',
      description:
        'Send no less than 0.11 MYST to the address below. Important: only Polygon blockchain MYST is supported! Dont’t have any MYST? Read here now to get it.',
      component: 'Direct',
      logo: Direct,
    },
  ],
  [
    'paypal',
    {
      summary: () => `Pay with PayPal (1 USD)`,
      title: 'Pay with Paypal ',
      description:
        'You will be charged 1 USD plus applicable VAT. Please select your country of residence below to proceed. ',
      component: 'Gateway',
      note: 'Note: After clicking Pay 1 USD below, new tab/window will be opened and you will be redirected to Paypal to complete transaction.',
      logo: PayPal,
      paymentName: 'PayPal',
    },
  ],
  [
    'stripe',
    {
      summary: () => `Pay with Credit or Debit card (1 USD)`,
      title: 'Pay with Credit or Debit card',
      description:
        'You will be charged 1 USD plus applicable VAT. Please select your country of residence below to proceed.',
      component: 'Gateway',
      note: 'Note: After clicking Pay 1 USD below, new tab/window will be opened and you will be redirected to complete transaction.',
      logo: Stripe,
      paymentName: 'card',
    },
  ],
])

export const gatewayDescriptor = (gatewayName: string): GatewayDescriptor => {
  return SUPPORTED_GATEWAYS.get(gatewayName) ?? EMPTY
}

/**
 * The payment backend allows one registration top-up order per identity.
 * Returns the unfinished card/PayPal order (if any) that blocks starting a payment with another gateway.
 */
export const findUnfinishedOrder = (
  orders: PaymentOrder[],
  availableGateways: string[],
  exceptGateway?: string,
): PaymentOrder | undefined =>
  orders.find(
    (o) =>
      o.status === 'new' &&
      o.gatewayName !== exceptGateway &&
      availableGateways.includes(o.gatewayName) &&
      gatewayDescriptor(o.gatewayName).component === 'Gateway',
  )
