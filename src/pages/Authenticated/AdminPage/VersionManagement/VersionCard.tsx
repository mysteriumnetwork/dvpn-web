/**
 * Copyright (c) 2021 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { LocalVersion, RemoteVersion } from '../../../../api/ui-version-management'
import dates from '../../../../commons/dates'
import Button from '../../../../components/Buttons/Button'
import { ReactComponent as Triangle } from '../../../../assets/images/triangle-down.svg'
import { useState } from 'react'

const { date2human } = dates
interface Props {
  remote: RemoteVersion
  local?: LocalVersion
  bundledVersion: string
  releaseNotes?: JSX.Element
  onDownload?: () => void
  onSwitchVersion: () => void
  downloadInProgress: boolean
  inUse: boolean
  preRelease?: boolean
  loading?: boolean
}

export const VersionCard = ({
  remote,
  local,
  bundledVersion,
  onDownload,
  onSwitchVersion,
  downloadInProgress,
  releaseNotes,
  inUse,
  preRelease,
  loading,
}: Props) => {
  const canSwitchTo = local && !inUse
  const isBundled = remote.name === bundledVersion
  const canDownload = !local && !isBundled
  const [showNotes, setShowNotes] = useState(false)
  const handleAccordion = () => setShowNotes(!showNotes)
  return (
    <div key={remote.name} className="flex w-[350px] flex-col items-start gap-2.5 rounded-[20px] bg-[#F6F6FA] p-5">
      <div className="flex w-full items-center justify-between gap-[15px]">
        <div>
          <div className="font-semibold text-light-main">{remote.name}</div>
          <div className="text-[14px] font-bold text-primary">
            {isBundled && 'bundled'}
            {preRelease && 'pre-release'}
          </div>
        </div>

        {canDownload && (
          <Button
            loading={loading}
            onClick={onDownload}
            disabled={downloadInProgress}
            variant="secondary-outlined"
            size="sm"
            label="Download"
          />
        )}
        {canSwitchTo && (
          <Button loading={loading} onClick={onSwitchVersion} disabled={downloadInProgress} size="sm" label="Switch" />
        )}
      </div>
      <div className="text-[14px] text-light-secondary">{date2human(remote.releasedAt)}</div>
      <div
        className="flex cursor-pointer items-center gap-2.5 text-[12px] text-light-secondary"
        onClick={handleAccordion}
      >
        Show release notes
        <Triangle className={showNotes ? 'rotate-180' : undefined} />
      </div>
      <div className={showNotes ? 'flex' : 'hidden'}>{releaseNotes ? releaseNotes : 'No notes for this release'}</div>
    </div>
  )
}
