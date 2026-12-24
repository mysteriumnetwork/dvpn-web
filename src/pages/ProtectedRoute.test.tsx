/**
 * Copyright (c) 2026 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import ROUTES from '../constants/routes'
import { updateAuthenticatedStore } from '../redux/app.slice'
import { store } from '../redux/store'
import { Protected } from './ProtectedRoute'

const open = (path: string) =>
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route element={<Protected />}>
            <Route path={ROUTES.HOME} element="login" />
            <Route path="*" element="page" />
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>,
  )

const PAGES = [
  ROUTES.DASHBOARD,
  ROUTES.IDENTITY,
  ROUTES.EARNINGS,
  ROUTES.SESSIONS,
  ROUTES.SETTINGS,
  ROUTES.HELP,
  ROUTES.NODE_CLAIM,
  ROUTES.ADMIN,
]

describe('Protected', () => {
  it.each(PAGES)('%s goes to login when logged out', (path) => {
    store.dispatch(updateAuthenticatedStore({ authenticated: false, withDefaultCredentials: false }))
    open(path)

    expect(screen.queryByText('login')).not.toBeNull()
  })

  it.each(PAGES)('%s opens when logged in', (path) => {
    store.dispatch(updateAuthenticatedStore({ authenticated: true, withDefaultCredentials: false }))
    open(path)

    expect(screen.queryByText('page')).not.toBeNull()
  })
})
