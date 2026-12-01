/**
 * Copyright (c) 2026 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import Spinner from '../../../../../../../components/Spinner/Spinner'

export const StepLoading = () => (
  <div className="flex size-full min-h-[200px] items-center justify-center">
    <Spinner size="3xl" />
  </div>
)
