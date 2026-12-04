/**
 * Copyright (c) 2023 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { PasswordSetComponents } from './PasswordSetComponents'
import React, { useState } from 'react'
import { LabeledInput } from '../../../../components/Inputs/LabeledInput'
import { Form } from '../../../../components/Inputs/Form'
import Button from '../../../../components/Buttons/Button'
import { validatePassword } from '../../../../commons/passwords'
import toasts from '../../../../commons/toasts'
import { DEFAULT_PASSWORD, DEFAULT_USERNAME } from '../../../../constants/defaults'
import { store } from '../../../../redux/store'
import { updateAuthenticatedStore } from '../../../../redux/app.slice'
import errors from '../../../../commons/errors'
import { tequila } from '../../../../api/tequila'
import { InfoIcon } from '../../../../components/Icons/Icons'
import { Tooltip } from '../../../../components/Tooltip/Tooltip'

const { api } = tequila

const { Page, LockRow, GTitle, GSubTitle, GDescription, GradientCard, Welcome, WhiteCard } = PasswordSetComponents

interface State {
  password: string
  confirmPassword: string
  passwordError: string
}

const INITIAL_STATE: State = {
  password: '',
  confirmPassword: '',
  passwordError: '',
}

export const PasswordResetPage = () => {
  const [state, setState] = useState({
    ...INITIAL_STATE,
  })

  const handlePassword = (value: string) => setState((p) => ({ ...p, password: value, passwordError: '' }))
  const handleConfirmPassword = (value: string) =>
    setState((p) => ({ ...p, confirmPassword: value, passwordError: '' }))
  const handlePasswordError = (value: string) => setState((p) => ({ ...p, passwordError: value }))
  const [loading, setLoading] = useState(false)

  const passwordError = state.passwordError.length > 0

  const handleSubmit = async () => {
    const validationResult = validatePassword(state.password, state.confirmPassword)
    if (!validationResult.success) {
      toasts.toastError(validationResult.errorMessage)
      handlePasswordError(validationResult.errorMessage)
      return
    }

    try {
      setLoading(true)
      await api.authChangePassword({
        username: DEFAULT_USERNAME,
        oldPassword: DEFAULT_PASSWORD,
        newPassword: state.password,
      })

      store.dispatch(updateAuthenticatedStore({ authenticated: true, withDefaultCredentials: false }))
    } catch (err: any) {
      errors.parseToastError(err)
    }
    setLoading(false)
  }

  return (
    <Page>
      <Form onSubmit={handleSubmit}>
        <WhiteCard>
          <Welcome />
          <GradientCard>
            <GTitle className="text-center">Password Reset</GTitle>
            <GSubTitle>
              Create Password{' '}
              <Tooltip
                content={
                  <div className="max-w-[400px] leading-[26px] max-md:w-[300px] max-md:max-w-fit">
                    Please set your Node Web UI password. It gives you protected external access to the node from the
                    local network or the Internet. You can always reset the Web UI password locally, by deleting the{' '}
                    <b>
                      <i>nodeui-pass</i>
                    </b>{' '}
                    file in your Node data directory. Your password must contain at least 10 characters.
                  </div>
                }
              >
                <InfoIcon className="size-5" />
              </Tooltip>
            </GSubTitle>
            <GDescription>
              Please set your Node UI password. Your password must contain at least 10 characters.
            </GDescription>
            <div className="flex w-full flex-col gap-5">
              <LabeledInput
                errorMessage={state.passwordError}
                label="Password"
                fluid
                isError={passwordError}
                type="password"
                value={state.password}
                onChange={handlePassword}
                disabled={loading}
                errorMessagePadding={!!state.passwordError}
              />
              <LabeledInput
                errorMessage={state.passwordError}
                label="Confirm password"
                fluid
                isError={passwordError}
                type="password"
                value={state.confirmPassword}
                onChange={handleConfirmPassword}
                disabled={loading}
                errorMessagePadding={!!state.passwordError}
              />
            </div>
            <Button loading={loading} type="submit" fluid className="md:max-w-72" label="CONFIRM" />
            <LockRow />
          </GradientCard>
        </WhiteCard>
      </Form>
    </Page>
  )
}
