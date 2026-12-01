/**
 * Copyright (c) 2022 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

// @ts-ignore
import { TermsExitNode } from '@mysteriumnetwork/terms'
import ReactHtmlParser from 'react-html-parser'
import showdown from 'showdown'
import { ReactComponent as InfoIcon } from '../../../../assets/images/info-big.svg'
import { ModalV2 } from '../../../../components/Modals/ModalV2'
import { Button } from '../../../../components/Buttons/Button'
import zIndexes from '../../../../constants/z-indexes'
import { TERMS } from '../../../../constants/urls'
import complexActions from '../../../../redux/complex.actions'

interface Props {
  show: boolean
  hideAgree?: boolean
  onClose?: () => void
  onCloseLabel?: string
}
const md = new showdown.Converter()

export const TOSModal = ({ show = false, onClose, hideAgree, onCloseLabel }: Props) => {
  const termsHtml = md.makeHtml(TermsExitNode)
  const agree = async () => {
    await complexActions.acceptWithTermsAndConditions()
  }
  return (
    <ModalV2
      isOpen={show}
      dismissible={false}
      size="lg"
      zIndex={zIndexes.onboardingModal}
      title={
        <div className="flex flex-col items-center gap-3 text-center">
          <InfoIcon />
          Terms and Conditions
        </div>
      }
    >
      <div className="flex flex-col items-center w-full h-full max-md:flex-1 max-md:min-h-0">
        {!hideAgree && (
          <div className="mt-5 px-[15px] text-center text-sm text-primary md:px-0 md:text-lg">
            Please click agree to access Node UI
          </div>
        )}
        <div className="my-5 px-[15px] text-center text-sm text-primary md:px-0 md:text-lg">
          You can also find it{' '}
          <a className="text-primary underline underline-offset-2" href={TERMS} target="_blank" rel="noreferrer">
            here
          </a>
        </div>
        <div className="flex flex-col items-baseline justify-start w-[90%] max-h-[200px] overflow-auto text-xs font-medium text-light-main max-md:flex-1 max-md:min-h-0 max-md:max-h-none">
          {ReactHtmlParser(termsHtml)}
        </div>
        <div className="flex justify-center gap-5 mt-5">
          {onClose && (
            <Button
              label={onCloseLabel || 'Cancel'}
              variant="outlined"
              size="sm"
              className="rounded-full"
              onClick={onClose}
            />
          )}
          {!hideAgree && (
            <Button
              label="Agree"
              size="sm"
              className="rounded-full"
              onClick={() => {
                agree()
              }}
            />
          )}
        </div>
      </div>
    </ModalV2>
  )
}
