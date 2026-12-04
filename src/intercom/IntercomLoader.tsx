/**
 * Copyright (c) 2022 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { useEffect } from 'react'
import { useAppSelector } from '../commons/hooks'
import { MEDIA_QUERIES, useMediaQuery } from '../commons/media'
import { selectors } from '../redux/selectors'
import { initIntercom, updateIntercom } from './intercom'

export const IntercomLoader = () => {
  const { authenticated: loggedIn } = useAppSelector(selectors.auth)
  useEffect(() => {
    if (!loggedIn) {
      return
    }

    initIntercom()
  }, [loggedIn])

  const isMobile = useMediaQuery(MEDIA_QUERIES.mobile)
  // this is just to handle mobile view on desktop
  useEffect(() => {
    updateIntercom(isMobile ? 'mobile' : 'desktop')
  }, [isMobile, loggedIn])

  return <></>
}
