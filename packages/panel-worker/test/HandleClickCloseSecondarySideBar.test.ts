import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as HandleClickCloseSecondarySideBar from '../src/parts/HandleClickCloseSecondarySideBar/HandleClickCloseSecondarySideBar.ts'

test('handleClickCloseSecondarySideBar invokes Layout.hideSecondarySideBar and not Layout.hidePanel', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.hidePanel': async () => {},
    'Layout.hideSecondarySideBar': async () => {},
  })
  const state = createDefaultState()

  const result = await HandleClickCloseSecondarySideBar.handleClickCloseSecondarySideBar(state)

  expect(result).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([['Layout.hideSecondarySideBar']])
})
