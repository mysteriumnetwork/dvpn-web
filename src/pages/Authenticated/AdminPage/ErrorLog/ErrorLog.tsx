/**
 * Copyright (c) 2022 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { useEffect, useMemo, useState } from 'react'
import storage from '../../../../commons/localStorageWrapper'
import errorInterceptors, { ErrorEntry, ErrorLog as EL } from '../../../../api/error.interceptors'
import dates from '../../../../commons/dates'
import Clipboard from 'clipboard'
import toasts from '../../../../commons/toasts'
import { PanelCard } from '../PanelCard'
import { nanoid } from 'nanoid'

const Error = ({ code, message, tag, createdAt }: ErrorEntry) => {
  const uid = useMemo(() => nanoid(), [])
  useEffect(() => {
    const clipboard = new Clipboard(`.clipboard-${uid}`)
    return () => clipboard.destroy()
  }, [])

  const copyText = useMemo(
    () =>
      `${dates.date2human(new Date(createdAt).toISOString())}\nTag:\t\t${tag}\nCode:\t\t${code}\nMessage:\t${message}`,
    [code, message, tag, createdAt],
  )

  return (
    <div
      className={`${uid} flex w-[400px] cursor-pointer rounded-[20px] bg-[#F6F6FA] p-5 hover:bg-purple-300`}
      onClick={() => toasts.toastSuccess('Copied to Clipboard')}
      data-clipboard-text={copyText}
    >
      <div className="flex w-full flex-col items-start justify-start gap-[15px]">
        <div className="flex w-full justify-between gap-[50px]">
          <div className="flex w-full flex-col items-start justify-start gap-[15px]">
            <div className="text-light-main">Time:</div>
            <div className="text-[12px] text-light-secondary">
              {dates.date2human(new Date(createdAt).toISOString())}
            </div>
          </div>
          <div className="flex w-full flex-col items-start justify-start gap-[15px]">
            <div className="text-light-main">Error code:</div>
            <div className="text-[12px] text-light-secondary">{code}</div>
          </div>
        </div>
        <div className="flex w-full justify-between gap-[50px]">
          <div className="flex w-full flex-col items-start justify-start gap-[15px]">
            <div className="text-light-main">Error tag:</div>
            <div className="text-[12px] text-light-secondary">{tag}</div>
          </div>
          <div className="flex w-full flex-col items-start justify-start gap-[15px]">
            <div className="text-light-main">Error message:</div>
            <div className="text-[12px] text-light-secondary">{message}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export const ErrorLog = () => {
  const [errorLog, setErrorLog] = useState<EL>({ errors: [] })

  useEffect(() => {
    setErrorLog(storage.get<EL>(errorInterceptors.KEY_ERROR_LOG) || { errors: [] })
  }, [])

  return (
    <PanelCard title="Error logs">
      <div className="flex max-h-[400px] flex-col gap-2.5 overflow-y-scroll p-[5px]">
        {errorLog.errors
          .sort((a, b) => b.createdAt - a.createdAt)
          .map((error, index) => (
            <Error key={index} {...error} />
          ))}
      </div>
    </PanelCard>
  )
}
