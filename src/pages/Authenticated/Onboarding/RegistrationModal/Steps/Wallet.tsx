/**
 * Copyright (c) 2022 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { LabeledInput } from '../../../../../components/Inputs/LabeledInput'
import { RegistrationStepProps } from '../types'
import { Button } from '../../../../../components/Buttons/Button'
import { isValidEthereumAddress } from '../../../../../commons/ethereum.utils'
import { toast } from 'react-toastify'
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

  const isInvalidWithdrawalAddress = () => {
    return !isValidEthereumAddress(beneficiary)
  }

  const handleFinish = async () => {
    try {
      if (isInvalidWithdrawalAddress()) {
        toast.error('Invalid wallet address')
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
    <div className="flex w-full min-w-0 flex-col">
      <div className="text-[32px] font-semibold text-light-secondary max-md:text-[24px]">Wallet Address</div>
      <div className="my-2.5 text-[12px] leading-[22px] text-light-main">
        Your earnings will be automatically transferred to your account. 🎉 Please add your ERC-20 Polygon compatible
        wallet for automatic withdrawals.
      </div>
      <div className="my-[45px] max-md:my-2.5">
        <LabeledInput
          label="Withdrawal Address"
          required
          placeholder="0x..."
          onChange={setBeneficiary}
          value={beneficiary}
          fluid
          errorMessagePadding={false}
        />
      </div>
      <div className="my-2.5 text-[12px] leading-[22px] text-light-main">
        Make sure withdrawal address is from ERC-20 Polygon compatible wallet (e.g MetaMask or MyEtherWallet)
      </div>
      <Link className="mb-[5px]" href={DOCS_METAMASK} target="_blank" rel="noreferrer">
        Check here for instructions how to setup MYST token on MetaMask
      </Link>
      <div className="grow max-md:mb-2.5" />
      <Button label="Finish" fluid size="sm" className="rounded-full" onClick={handleFinish} />
    </div>
  )
}

export default NetworkRegistration
