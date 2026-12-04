/**
 * Copyright (c) 2022 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { useAppSelector } from '../../../../commons/hooks'
import remoteStorage from '../../../../commons/remoteStorage'
import { AVATAR_ICONS_DEFINITIONS, AvatarNames, KEY_PROFILE_ICON } from '../../../../commons/profiles'

export const Profile = () => {
  const activeIconKey = useAppSelector(remoteStorage.selector<AvatarNames>(KEY_PROFILE_ICON)) || 'gorilla'
  const Icon = AVATAR_ICONS_DEFINITIONS.find((def) => def.key === activeIconKey)!.icon
  return (
    <div>
      <Icon className="size-9" />
    </div>
  )
}
