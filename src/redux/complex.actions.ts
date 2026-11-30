/**
 * Copyright (c) 2023 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { tequila } from '../api/tequila'
import { DEFAULT_IDENTITY_PASSPHRASE } from '../constants/defaults'

import {
  updateAuthenticatedStore,
  updateBeneficiaryStore,
  updateBeneficiaryTxStatusStore,
  updateChainSummaryStore,
  updateChatOpenedStore,
  updateConfigStore,
  updateDefaultConfigStore,
  updateFeesStore,
  updateIdentityRefStore,
  updateLoadingStore,
  updateNatTypeResponseStore,
  updateTermsStore,
} from './app.slice'
import { store } from './store'
import errors from '../commons/errors'
import { Config } from 'mysterium-vpn-js'
import termsPackageJson from '@mysteriumnetwork/terms/package.json'
import termsJson from '@mysteriumnetwork/terms/package.json'

const { api } = tequila

const updateTermsStoreAsync = async () => {
  const { dispatch } = store
  const terms = await api.terms()
  dispatch(
    updateTermsStore({
      acceptedVersion: terms.agreedVersion,
    }),
  )
}

const fetchIdentityAndRelativeInformationAsync = async () => {
  const { dispatch } = store
  // nat type takes a lot of time to resolve
  tequila.api.natType().then((response) => dispatch(updateNatTypeResponseStore(response)))
  const identityRef = await api.identityCurrent({ passphrase: DEFAULT_IDENTITY_PASSPHRASE })
  dispatch(updateIdentityRefStore(identityRef))
  await api.identityBalanceRefresh(identityRef.id)
  await refreshBeneficiary(identityRef.id)
  await api
    .beneficiaryTxStatus(identityRef.id)
    .then((txStatus) => dispatch(updateBeneficiaryTxStatusStore(txStatus)))
    .catch(() => {
      // 404
    })
}

const fetchConfigAsync = async () => {
  const { dispatch } = store
  const config = await api.config()
  dispatch(updateConfigStore(config))
}

const fetchDefaultConfigAsync = async () => {
  const { dispatch } = store
  const defaultConfig = await api.defaultConfig()
  dispatch(updateDefaultConfigStore(defaultConfig))
}

const fetchChainSummaryAsync = async () => {
  try {
    const { dispatch } = store
    const chainSummary = await api.chainSummary()
    dispatch(updateChainSummaryStore(chainSummary))
  } catch (err: any) {
    errors.parseToastError(err)
  }
}
const loadAppStateAfterAuthenticationAsync = async ({ isDefaultPassword }: { isDefaultPassword: boolean }) => {
  await store.dispatch(updateLoadingStore(true))
  await store.dispatch(
    updateAuthenticatedStore({
      authenticated: true,
      withDefaultCredentials: isDefaultPassword,
    }),
  )
  await updateTermsStoreAsync()
  await fetchIdentityAndRelativeInformationAsync()
  await fetchConfigAsync()
  await fetchDefaultConfigAsync()
  await fetchChainSummaryAsync()
  await startContinuouslyUpdatingFees()
  await store.dispatch(updateLoadingStore(false))
}

const logout = async () => {
  stopUpdatingFees()
  await api.authLogout()

  store.dispatch(updateLoadingStore(true))

  store.dispatch(updateAuthenticatedStore({ authenticated: false, withDefaultCredentials: false }))

  store.dispatch(updateLoadingStore(false))
}
const SECOND = 1000

const MIN_FEES_REFRESH_MS = SECOND * 10
const MAX_FEES_REFRESH_MS = SECOND * 60 * 60

// Only one fee polling chain may run: each start/stop bumps the chain id, and a chain whose id is no longer
// current (including one with a request still in flight) stops instead of scheduling its next poll.
let feesChainId = 0
let feesTimer: ReturnType<typeof setTimeout> | undefined

const stopUpdatingFees = () => {
  feesChainId++
  clearTimeout(feesTimer)
  feesTimer = undefined
}

const startContinuouslyUpdatingFees = async () => {
  stopUpdatingFees()
  await pollFees(feesChainId)
}

const pollFees = async (chainId: number) => {
  if (chainId !== feesChainId || !store.getState().app.auth.authenticated) {
    return
  }
  let refreshInMs = MIN_FEES_REFRESH_MS
  try {
    const response = await api.transactorFeesV2()
    if (chainId !== feesChainId) {
      return
    }
    const {
      current: { validUntil },
      serverTime,
    } = response
    const staleInMs = new Date(validUntil).getTime() - new Date(serverTime).getTime()
    store.dispatch(updateFeesStore(response))
    // Refresh 10s before the fees go stale, within [MIN, MAX]
    if (Number.isFinite(staleInMs)) {
      refreshInMs = Math.min(Math.max(staleInMs - SECOND * 10, MIN_FEES_REFRESH_MS), MAX_FEES_REFRESH_MS)
    }
  } catch (ignored: any) {
    // retry after MIN_FEES_REFRESH_MS
  }
  if (chainId === feesChainId) {
    feesTimer = setTimeout(() => pollFees(chainId), refreshInMs)
  }
}
const loadUIFeaturesBeforeAuthentificationAsync = async () => {
  await tequila.getUIFeatures().then((r) => {
    store.dispatch(updateConfigStore({ data: { ui: { features: r } } }))
  })
}
const refreshStoreConfig = async (): Promise<Config> => {
  return await api.config().then((config) => {
    store.dispatch(updateConfigStore(config))
    return config
  })
}

const acceptWithTermsAndConditions = async () => {
  return await api
    .termsUpdate({
      agreedProvider: true,
      agreedVersion: termsPackageJson.version,
    })
    .then(() => store.dispatch(updateTermsStore({ acceptedVersion: termsPackageJson.version })))
}

const refreshBeneficiary = async (identity: string) => {
  try {
    const beneficiaryResponse = await api.identityBeneficiary(identity)
    store.dispatch(updateBeneficiaryStore(beneficiaryResponse))
  } catch (ignored: any) {
    console.error('failed to update beneficiary')
  }
}

const setTrafficShaping = async (enabled: boolean, bandwidthKBps: number): Promise<Config> => {
  return await api
    .updateUserConfig({
      data: {
        shaper: {
          enabled: enabled,
          bandwidth: bandwidthKBps,
        },
      },
    })
    .then(refreshStoreConfig)
}

const setFeatures = async (features: string[]): Promise<Config> => {
  return api
    .updateUserConfig({
      data: {
        'ui.features': features.join(','),
      },
    })
    .then(refreshStoreConfig)
}

const recordTerms = async (): Promise<unknown> => {
  const now = new Date().toISOString().split('T')[0]
  return api
    .updateUserConfig({
      data: {
        'ui-terms.agreedToVersion': termsJson.version,
        'ui-terms.agreedAt': now,
      },
    })
    .then(refreshStoreConfig)
}

const setUserConfig = async (data: any): Promise<Config> => {
  return await api.updateUserConfig({ data }).then(refreshStoreConfig)
}

const setChatOpened = (b: boolean) => store.dispatch(updateChatOpenedStore(b))

const complexActions = {
  loadUIFeaturesBeforeAuthentificationAsync,
  loadAppStateAfterAuthenticationAsync,
  setTrafficShaping,
  setUserConfig,
  acceptWithTermsAndConditions,
  refreshBeneficiary,
  setFeatures,
  refreshStoreConfig,
  setChatOpened,
  logout,
  recordTerms,
}

export default complexActions
