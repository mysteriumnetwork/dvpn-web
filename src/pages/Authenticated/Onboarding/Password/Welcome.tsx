/**
 * Copyright (c) 2023 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import React from 'react'
import { LogoDarkIcon } from '../../../../components/Icons/Icons'

export const Welcome = () => {
  return (
    <div className="flex flex-col items-center justify-center max-md:self-center max-[300px]:hidden">
      <LogoDarkIcon className="size-12 md:size-16" />
      <div className="flex flex-col">
        <h1 className="text-center text-[40px] text-primary max-md:text-[30px] max-[300px]:text-[20px]">Welcome</h1>
        <h1 className="mt-0 text-center text-[30px] text-purple-800 max-md:text-[26px]">Node runner!</h1>
        <div className="mt-2.5 text-center text-[18px] font-normal text-primaryLight">Let's get you up and running</div>
      </div>
    </div>
  )
}
