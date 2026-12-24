/**
 * Copyright (c) 2026 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { AxiosAdapter } from 'axios'
import { CONTENT_TYPE_ERR_V1 } from 'mysterium-vpn-js'
import { store } from '../redux/store'
import { updateAuthenticatedStore } from '../redux/app.slice'
import toasts from '../commons/toasts'
import { tequila } from './tequila'

const authenticated = () => store.getState().app.auth.authenticated

// Fails the request below the interceptors, so they see the same errors as with a real node.
const failWith =
  (response?: { status: number; data: string; headers: Record<string, string> }): AxiosAdapter =>
  (config) =>
    Promise.reject(Object.assign(new Error('Network Error'), { config, response: response && { ...response, config } }))

const request = (adapter: AxiosAdapter) => tequila.http.get('/identities', { adapter })

const nodeError = (status: number, code: string) => ({
  status,
  data: JSON.stringify({ error: { code, message: 'Message' }, status, path: '/auth/password' }),
  headers: { 'content-type': CONTENT_TYPE_ERR_V1 },
})

describe('expired session', () => {
  let toast: jest.SpyInstance

  beforeEach(() => {
    toast = jest.spyOn(toasts, 'toastWarning').mockImplementation(() => {})
    store.dispatch(updateAuthenticatedStore({ authenticated: true, withDefaultCredentials: false }))
  })

  afterEach(() => toast.mockRestore())

  it('logs out once when the token is rejected', async () => {
    const rejected = failWith({ status: 401, data: '', headers: {} })

    await expect(request(rejected)).rejects.toThrow()
    await expect(request(rejected)).rejects.toThrow()

    expect(authenticated()).toBe(false)
    expect(toast).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['wrong old password', failWith(nodeError(401, 'shall_not_pass'))],
    ['server error', failWith({ status: 500, data: '', headers: {} })],
    ['no response', failWith()],
  ])('keeps the session on %s', async (_, adapter) => {
    await expect(request(adapter)).rejects.toThrow()

    expect(authenticated()).toBe(true)
    expect(toast).not.toHaveBeenCalled()
  })
})
