/**
 * Copyright (c) 2023 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { HTMLAttributes } from 'react'
import { twMerge } from 'tailwind-merge'
import { Welcome } from './Welcome'
import { ReactComponent as LockIcon } from '../../../../assets/images/onboarding/lock.svg'

type DivProps = HTMLAttributes<HTMLDivElement>

const withClasses =
  (base: string) =>
  ({ className, ...rest }: DivProps) =>
    <div className={twMerge(base, className)} {...rest} />

const Page = withClasses(
  'flex w-full min-h-dvh items-center justify-center px-[clamp(12px,3vw,40px)] py-[clamp(12px,3vh,40px)] ' +
    '[&>form]:flex [&>form]:w-full [&>form]:justify-center max-[300px]:p-0',
)

const WhiteCard = withClasses(
  'grid w-full max-w-[1100px] grid-cols-[minmax(220px,1fr)_minmax(0,620px)] items-center justify-items-center ' +
    'gap-[clamp(16px,3vw,48px)] rounded-[30px] bg-white px-[clamp(16px,3vw,40px)] py-[clamp(16px,3vh,40px)] ' +
    'shadow-[0_20px_60px_0_#0000651a] ' +
    'max-md:max-w-[620px] max-md:grid-cols-1 max-md:gap-[clamp(12px,2vh,20px)] max-md:p-[clamp(12px,3vw,20px)] ' +
    'max-[300px]:rounded-none max-[300px]:p-0',
)

const GradientCard = withClasses(
  'relative flex w-full flex-col items-center justify-center gap-[clamp(12px,2.4vh,24px)] ' +
    'rounded-[clamp(24px,4vw,40px)] bg-[linear-gradient(180deg,#dfdff1_0%,#f7f8fe_100%)] ' +
    'px-[clamp(16px,4vw,56px)] py-[clamp(20px,4vh,56px)] shadow-[0_20px_60px_0_#0000651a] ' +
    'max-md:px-[clamp(16px,4vw,40px)] max-md:pb-14 max-md:pt-[clamp(20px,3vh,32px)] max-[300px]:rounded-none',
)

const GTitle = withClasses('w-full text-left text-[32px] font-bold text-light-main')

const GSubTitle = withClasses('flex w-full items-center gap-3 text-left text-[20px] font-semibold text-light-main')

const GDescription = withClasses('w-full text-left text-[14px] font-normal leading-[22px] text-light-secondary')

const LockRow = () => (
  <div className="pointer-events-none absolute bottom-0 right-0 max-md:left-0 max-[300px]:hidden">
    <LockIcon className="absolute -bottom-10 -right-10 h-[129px] w-[150px] max-md:-bottom-9 max-md:left-1/2 max-md:right-auto max-md:h-20 max-md:w-[106px] max-md:-translate-x-1/2" />
  </div>
)

export const PasswordSetComponents = {
  Page,
  WhiteCard,
  GradientCard,
  Welcome,
  GTitle,
  GDescription,
  GSubTitle,
  LockRow,
}
