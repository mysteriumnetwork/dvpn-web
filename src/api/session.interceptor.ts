/**
 * Copyright (c) 2026 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { APIError } from 'mysterium-vpn-js'
import { store } from '../redux/store'
import { updateAuthenticatedStore } from '../redux/app.slice'
import toasts from '../commons/toasts'

// The node rejects an invalid token with an empty 401, which the API client reports with the code 'internal'.
// Other 401s, like a wrong old password, have their own code.
const isExpiredSession = (error: unknown): boolean =>
  error instanceof APIError && error.response.status === 401 && error.response.error.code === 'internal'

export const handleExpiredSession = (error: unknown) => {
  if (isExpiredSession(error) && store.getState().app.auth.authenticated) {
    store.dispatch(updateAuthenticatedStore({ authenticated: false, withDefaultCredentials: false }))
    toasts.toastWarning('Your session has expired. Please log in again.')
  }
  return Promise.reject(error)
}
