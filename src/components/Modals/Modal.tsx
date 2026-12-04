/**
 * Copyright (c) 2024 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'
import { XIcon } from '../Icons/Icons'
import { useKeyAction, useScrollLock } from '../../commons/hooks'
import Spinner from '../Spinner/Spinner'

type Size = 'sm' | 'md' | 'lg' | 'xl'

type Props = {
  readonly isOpen: boolean
  readonly onClose?: () => void
  readonly dismissible?: boolean
  readonly loading?: boolean
  readonly title?: ReactNode
  readonly size?: Size
  readonly zIndex?: number
  readonly className?: string
  readonly children?: ReactNode
}

export const Modal = ({
  isOpen,
  onClose,
  dismissible = true,
  loading,
  title,
  size = 'md',
  zIndex,
  className,
  children,
}: Props) => {
  useScrollLock(isOpen)
  useKeyAction({ key: 'Escape', action: dismissible ? onClose : undefined })

  return (
    <>
      {isOpen && (
        <div
          className="fixed top-0 bottom-0 left-0 right-0 md:bg-white/25 md:backdrop-blur-sm z-50"
          style={zIndex !== undefined ? { zIndex } : undefined}
        >
          <div className="relative w-full h-full flex flex-col justify-center items-center pt-[76px] md:pt-0">
            <div
              className={twMerge(
                'md:relative w-full h-full md:h-fit',
                size === 'sm' && 'md:w-[350px]',
                size === 'md' && 'md:w-[560px]',
                size === 'lg' && 'md:max-w-[720px]',
                size === 'xl' && 'md:w-[90%] md:max-w-[1200px]',
              )}
            >
              <div
                className={twMerge(
                  'md:relative flex flex-col w-full bg-white-50 p-5 md:px-16 md:py-12 overflow-y-auto',
                  'md:border border-solid border-white-175 md:rounded-3xl h-full md:h-fit md:max-h-[90vh]',
                  className,
                )}
              >
                {dismissible && (
                  <div className="absolute flex justify-end top-[18px] md:top-5 right-3.5 bg-white md:bg-transparent w-28">
                    <XIcon
                      className="cursor-pointer text-pink-525 p-1 size-10 bg-white md:bg-transparent"
                      onClick={onClose}
                    />
                  </div>
                )}
                {!dismissible && <div className="absolute top-[18px] right-3.5 h-10 w-28 bg-white md:hidden" />}
                {title && <div className="text-2xl font-bold text-blue-850 mb-6">{title}</div>}
                {children}
              </div>
              {loading && (
                <div className="absolute inset-x-0 bottom-0 top-[76px] z-10 flex items-center justify-center bg-purple-800/40 md:top-0 md:rounded-3xl">
                  <Spinner size="3xl" />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Modal
