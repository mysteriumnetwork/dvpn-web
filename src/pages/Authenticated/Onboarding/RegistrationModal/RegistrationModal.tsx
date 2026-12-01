/**
 * Copyright (c) 2022 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { ModalV2 } from '../../../../components/Modals/ModalV2'
import React, { Suspense, useEffect, useState } from 'react'
import { PaymentGateway } from 'mysterium-vpn-js'
import { tequila } from '../../../../api/tequila'
import { ReactComponent as PaymentSVG } from '../../../../assets/images/onboarding/payment.svg'
import { ReactComponent as WalletSVG } from '../../../../assets/images/onboarding/wallet.svg'
import { BreadCrumbs } from './BreadCrumbs'
import { toast } from 'react-toastify'
import { RegistrationStepProps } from './types'
import errors from '../../../../commons/errors'
import { gatewayDescriptor, ILLUSTRATION_CLASSES } from './gateways'
import zIndexes from '../../../../constants/z-indexes'
import { useMediaQuery } from 'react-responsive'
import { useAppSelector } from '../../../../commons/hooks'
import { selectors } from '../../../../redux/selectors'

const { api } = tequila

const Wallet = () => <WalletSVG className={ILLUSTRATION_CLASSES} />

const Payment = () => <PaymentSVG className={ILLUSTRATION_CLASSES} />

const PaymentMethodStep = React.lazy(() => import('./Steps/PaymentMethod'))
const PaymentStep = React.lazy(() => import('./Steps/Payment'))
const WalletStep = React.lazy(() => import('./Steps/Wallet'))

const steps = [
  {
    component: PaymentMethodStep,
    logo: () => <Payment />,
  },
  {
    component: PaymentStep,
    logo: (gateway: string) => {
      const Logo = gatewayDescriptor(gateway).logo
      if (!Logo) {
        return <Payment />
      }
      return <Logo />
    },
  },
  {
    component: WalletStep,
    logo: () => <Wallet />,
  },
]

interface Props {
  show?: boolean
}

export const RegistrationModal = ({ show }: Props) => {
  const [loading, setLoading] = useState(true)
  const [stepLoading, setStepLoading] = useState(false)
  const [step, setStep] = useState(0)
  const [allGateways, setAllGateways] = useState<PaymentGateway[]>([])
  const [gateway, setGateway] = useState('empty')
  const [beneficiary, setBeneficiary] = useState('')
  const isDesktop = useMediaQuery({ minWidth: 768 })
  const Step = steps[step].component
  const identity = useAppSelector(selectors.currentIdentity)

  useEffect(() => {
    ;(async () => {
      try {
        const [gateways, freeRegistrationEligibility, existingOrders] = await Promise.all([
          api.payment.gateways(),
          api.freeRegistrationEligibility(identity.id),
          api.payment.orders(identity.id),
        ])
        setAllGateways(gateways)
        if (freeRegistrationEligibility.eligible) {
          setStep(steps.length - 1)
        }
        if (existingOrders.length !== 0) {
          const order = existingOrders[0]
          setGateway(order.gatewayName)
          setStep(1)
        }
      } catch (err: any) {
        errors.parseToastError(err)
        toast.error('Could not retrieve payment gateways')
      }

      setLoading(false)
    })()
  }, [])

  const stepProps: RegistrationStepProps = {
    allGateways,
    gateway,
    selectGateway: (gw: string) => setGateway(gw),
    beneficiary,
    setBeneficiary: (beneficiary: string) => setBeneficiary(beneficiary),
    next: () => setStep((p) => p + 1),
    back: () => setStep((p) => p - 1),
    loading: stepLoading,
    setLoading: setStepLoading,
  }

  return (
    <ModalV2
      isOpen={!!show}
      dismissible={false}
      size="xl"
      zIndex={zIndexes.onboardingModal}
      loading={loading || stepLoading}
    >
      <div className="flex w-full flex-col items-center gap-[38px] max-md:gap-[15px]">
        <BreadCrumbs current={step} showStep={isDesktop} />
        <div className="flex w-full justify-between gap-20 max-lg:gap-10 max-md:flex-col max-md:items-center max-md:justify-start max-md:gap-[5px]">
          <div className="relative max-w-full md:max-w-[45%] md:shrink-0 max-md:flex max-md:items-center max-md:justify-center">
            {steps[step].logo(gateway)}
            {isDesktop && (
              <div className="absolute -right-2.5 top-[25px] flex size-[100px] items-center justify-center rounded-full bg-primary text-[64px] font-black text-white">
                {step + 1}
              </div>
            )}
          </div>
          <Suspense>
            <Step {...stepProps} />
          </Suspense>
        </div>
      </div>
    </ModalV2>
  )
}
