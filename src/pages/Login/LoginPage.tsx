/**
 * Copyright (c) 2022 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
/**
 * Copyright (c) 2020 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { useState } from 'react'
import { tequila } from '../../api/tequila'
import { DEFAULT_USERNAME } from '../../constants/defaults'
import { LabeledInput } from '../../components/Inputs/LabeledInput'
import { Form } from '../../components/Inputs/Form'
import Button from '../../components/Buttons/Button'
import errors from '../../commons/errors'
import { ReactComponent as LoginLogo } from '../../assets/images/onboarding/login.svg'
import complexActions from '../../redux/complex.actions'
import { MystnodesSSO } from './MystnodesSSO'
import { DOCS_FORGOT_PASSWORD } from '../../constants/urls'
import { Link } from '../../components/Common/Link'

const { api } = tequila

const LOGO_CLASSES =
  'block h-auto w-[min(100%,70vh)] max-w-[500px] aspect-[595/593] max-md:max-w-[220px] max-[430px]:max-w-40 ' +
  '[@media(max-height:700px)_and_(max-width:767px)]:max-w-[120px] [@media(max-height:560px)_and_(max-width:767px)]:hidden'

const HEADING_CLASSES = 'm-0 text-[clamp(32px,min(14cqi,11vh),72px)] leading-[1.1]'

const CONTROLS_CLASSES =
  'mt-[clamp(20px,3vh,32px)] flex flex-wrap gap-3 [&>button]:w-auto [&>button]:flex-auto ' +
  '[&>button:nth-child(2)>div:first-child]:w-auto ' +
  'max-md:flex-nowrap max-md:[&>button:nth-child(2)]:flex-none'

interface Props {
  onSuccess?: () => void
}

const LoginPage = ({ onSuccess = () => {} }: Props) => {
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handlePassword = (value: string) => setPassword(value)
  const inputError = error.length > 0
  const handleLogin = async () => {
    try {
      setLoading(true)
      await api.authLogin({
        username: DEFAULT_USERNAME,
        password: password,
      })
      await complexActions.loadAppStateAfterAuthenticationAsync({ isDefaultPassword: false })
    } catch (err: any) {
      errors.parseToastError(err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }
  return (
    <Form onSubmit={handleLogin}>
      <div className="flex min-h-dvh w-full flex-col items-center justify-center bg-white-110 p-[clamp(16px,4vw,40px)]">
        <div className="grid w-full max-w-[1100px] grid-cols-2 items-center gap-[clamp(24px,5vw,80px)] rounded-[clamp(20px,3vw,30px)] bg-white p-[clamp(20px,4vw,48px)] shadow-[0_4px_50px_rgba(0,0,0,0.09)] max-md:max-w-[520px] max-md:grid-cols-1 max-md:gap-4">
          <div className="flex min-w-0 items-center justify-center">
            <LoginLogo className={LOGO_CLASSES} />
          </div>
          <div className="flex min-w-0 flex-col justify-center [container-type:inline-size]">
            <div className="mb-[clamp(16px,4vh,40px)] flex flex-col break-words">
              <h1 className={`${HEADING_CLASSES} text-primary`}>Welcome</h1>
              <h1 className={`${HEADING_CLASSES} text-purple-800`}>node runner!</h1>
              <div className="mt-3 text-purple-800">Welcome Back! Please enter your Node UI password.</div>
            </div>

            <LabeledInput
              label="Password"
              errorMessage={error}
              fluid
              type="password"
              isError={inputError}
              value={password}
              onChange={handlePassword}
              errorMessagePadding={!!error}
            />

            <div className="mt-2 flex justify-end">
              <Link href={DOCS_FORGOT_PASSWORD} target="_blank" rel="noreferrer">
                Forgot password?
              </Link>
            </div>
            <div className={CONTROLS_CLASSES}>
              <Button type="submit" variant="primary" label="LOGIN" loading={loading} fluid />
              <MystnodesSSO />
            </div>
          </div>
        </div>
      </div>
    </Form>
  )
}

export default LoginPage
