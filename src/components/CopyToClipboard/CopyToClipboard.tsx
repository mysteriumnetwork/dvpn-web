/**
 * Copyright (c) 2020 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React, { useEffect, useMemo } from 'react'
import Clipboard from 'clipboard'
import toasts from '../../commons/toasts'
import { nanoid } from 'nanoid'
import { ReactComponent as CopySVG } from '../../assets/images/copy-to-clipboard.svg'

interface Props {
  text: string
  noToast?: boolean
}

const CopyToClipboard = ({ text, noToast }: Props) => {
  const uid = useMemo(() => nanoid(), [])

  useEffect(() => {
    const clipboard = new Clipboard(`.clipboard-${uid}`)
    return () => clipboard.destroy()
  }, [])

  const handleOnClick = () => {
    if (!noToast) {
      toasts.toastSuccess('Copied to clipboard')
    }
  }

  return (
    <div
      className={`clipboard-${uid} flex items-center justify-center`}
      data-clipboard-text={text}
      onClick={handleOnClick}
    >
      <CopySVG className="[&:active_circle]:fill-primaryLight [&:hover_circle]:fill-primaryLight/10" />
    </div>
  )
}

export default CopyToClipboard
