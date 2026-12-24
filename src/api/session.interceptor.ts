/**
 * Copyright (c) 2026 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { store } from '../redux/store'
import { updateAuthenticatedStore } from '../redux/app.slice'
import toasts from '../commons/toasts'

// The node rejects an invalid token with an empty 401. Other 401s, like a wrong old password, carry an error body.
const isExpiredSession = (error: any): boolean => error?.response?.status === 401 && !error.response.data

export const handleExpiredSession = (error: any) => {
  if (isExpiredSession(error) && store.getState().app.auth.authenticated) {
    store.dispatch(updateAuthenticatedStore({ authenticated: false, withDefaultCredentials: false }))
    toasts.toastWarning('Your session has expired. Please log in again.')
  }
  return Promise.reject(error)
}
