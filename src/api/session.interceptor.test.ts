/**
 * Copyright (c) 2026 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { store } from '../redux/store'
import { updateAuthenticatedStore } from '../redux/app.slice'
import toasts from '../commons/toasts'
import { handleExpiredSession } from './session.interceptor'

const authenticated = () => store.getState().app.auth.authenticated
const expired = { response: { status: 401, data: '' } }

describe('handleExpiredSession', () => {
  let toast: jest.SpyInstance

  beforeEach(() => {
    toast = jest.spyOn(toasts, 'toastWarning').mockImplementation(() => {})
    store.dispatch(updateAuthenticatedStore({ authenticated: true, withDefaultCredentials: false }))
  })

  afterEach(() => toast.mockRestore())

  it('logs out once when the token is rejected', async () => {
    await expect(handleExpiredSession(expired)).rejects.toBe(expired)
    await expect(handleExpiredSession(expired)).rejects.toBe(expired)

    expect(authenticated()).toBe(false)
    expect(toast).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['401 with an error body', { response: { status: 401, data: { error: { code: 'unauthorized' } } } }],
    ['another status', { response: { status: 500, data: '' } }],
    ['no response', new Error('Network Error')],
  ])('keeps the session on %s', async (_, error) => {
    await expect(handleExpiredSession(error)).rejects.toBe(error)

    expect(authenticated()).toBe(true)
    expect(toast).not.toHaveBeenCalled()
  })
})
