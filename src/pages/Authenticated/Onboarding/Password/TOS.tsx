/**
 * Copyright (c) 2023 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { Checkbox } from '../../../../components/Inputs/Checkbox'
import React, { useState } from 'react'
import { TOSModal } from '../../Components/TOSModal/TOSModal'
import complexActions from '../../../../redux/complex.actions'

type Props = {
  onAgree: (b: boolean) => void | Promise<void>
  isAgreed: boolean
  isError?: boolean
}

export const TOS = ({ onAgree, isAgreed, isError }: Props) => {
  const [showTos, setShowTos] = useState(false)
  return (
    <div className="flex items-center gap-3 text-light-secondary text-sm">
      <div className="shrink-0">
        <Checkbox
          checked={isAgreed}
          isError={isError}
          onChange={async (c) => {
            onAgree(c)
            if (c) {
              await complexActions.recordTerms()
            }
          }}
        />
      </div>
      <span>
        I agree to{' '}
        <span
          className="font-semibold no-underline cursor-pointer text-primary whitespace-nowrap"
          role="button"
          onClick={() => setShowTos(true)}
        >
          Terms and Conditions
        </span>
      </span>
      <TOSModal show={showTos} hideAgree onClose={() => setShowTos(false)} onCloseLabel="Close" />
    </div>
  )
}
