/**
 * Copyright (c) 2022 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { useState } from 'react'
import { LabeledInput } from '../../../../../components/Inputs/LabeledInput'
import { RegistrationStepProps } from '../types'
import { Button } from '../../../../../components/Buttons/Button'
import { isValidEthereumAddress } from '../../../../../commons/ethereum.utils'
import errors from '../../../../../commons/errors'
import { useAppSelector } from '../../../../../commons/hooks'
import { selectors } from '../../../../../redux/selectors'
import identities from '../../../../../commons/identities'
import { tequila } from '../../../../../api/tequila'
import { DOCS_METAMASK } from '../../../../../constants/urls'
import { Link } from '../../../../../components/Common/Link'

const { api } = tequila

const NetworkRegistration = ({ next, beneficiary, setBeneficiary, loading, setLoading }: RegistrationStepProps) => {
  const identity = useAppSelector(selectors.currentIdentity)

  const [addressError, setAddressError] = useState('')

  const validateAddress = (address: string): string => {
    if (!address.trim()) {
      return 'Enter your withdrawal address'
    }
    if (!isValidEthereumAddress(address)) {
      return 'Invalid wallet address. Use an ERC-20 Polygon address starting with 0x'
    }
    return ''
  }

  const handleAddressChange = (value: string) => {
    setBeneficiary(value)
    setAddressError('')
  }

  const handleFinish = async () => {
    try {
      const error = validateAddress(beneficiary)
      if (error) {
        setAddressError(error)
        return
      }

      setLoading(true)
      if (identities.isUnregistered(identity) || identities.isRegistrationError(identity)) {
        await api.identityRegister(identity.id, {
          beneficiary,
          stake: 0,
        })
      }
    } catch (err: any) {
      errors.parseToastError(err)
    }
    setLoading(false)
  }

  return (
    <div className="flex w-full min-w-0 grow flex-col">
      <div className="text-[32px] font-semibold text-light-secondary max-md:text-[24px]">Wallet Address</div>
      <div className="my-2.5 text-[12px] leading-[22px] text-light-main">
        Your earnings will be automatically transferred to your account &nbsp;🎉
        <br />
        Please add your ERC-20 Polygon compatible wallet for automatic withdrawals.
      </div>
      <div className="mt-5 max-md:my-2.5">
        <LabeledInput
          label="Withdrawal Address"
          required
          placeholder="0x..."
          onChange={handleAddressChange}
          value={beneficiary}
          fluid
          isError={!!addressError}
          errorMessage={addressError}
          errorMessagePadding={!!addressError}
        />
      </div>
      <div className="mt-2.5 mb-8 text-[12px] leading-[22px] text-light-secondary">
        Make sure withdrawal address is from ERC-20 Polygon compatible wallet (e.g MetaMask or MyEtherWallet)
      </div>
      <div className="mt-auto flex flex-col">
        <Link className="text-sm mb-3.5" href={DOCS_METAMASK} target="_blank" rel="noreferrer">
          Learn how to set up MYST in MetaMask
        </Link>
        <Button label="Finish" fluid size="sm" onClick={handleFinish} />
      </div>
    </div>
  )
}

export default NetworkRegistration
