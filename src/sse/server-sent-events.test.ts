/**
 * Copyright (c) 2026 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import ConnectToSSE from './server-sent-events'

describe('ConnectToSSE', () => {
  it('closes the connection on disconnect', () => {
    const close = jest.fn()
    Object.assign(window, { EventSource: jest.fn(() => ({ close })) })

    const disconnect = ConnectToSSE(() => {})
    expect(close).not.toHaveBeenCalled()

    disconnect()
    expect(close).toHaveBeenCalledTimes(1)
  })
})
