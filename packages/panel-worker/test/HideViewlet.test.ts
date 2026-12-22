import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { hideViewlet } from '../src/parts/HideViewlet/HideViewlet.ts'

test('hideViewlet supports older renderers without Viewlet.hide', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.dispose': async () => {},
    'Viewlet.hide': async () => {
      throw new Error('command Viewlet.hide not found')
    },
  })
  expect(await hideViewlet(12)).toStrictEqual([])
  expect(mockRpc.invocations).toStrictEqual([
    ['Viewlet.hide', 12],
    ['Viewlet.dispose', 12, true],
  ])
})

test('hideViewlet propagates cleanup failures without retrying disposal', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.hide': async () => {
      throw new Error('worker cleanup failed')
    },
  })
  await expect(hideViewlet(12)).rejects.toThrow('worker cleanup failed')
  expect(mockRpc.invocations).toStrictEqual([['Viewlet.hide', 12]])
})

test('hideViewlet falls back when an older renderer ignores an unknown command', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.dispose': async () => {},
    'Viewlet.hide': async () => {},
  })
  expect(await hideViewlet(12)).toStrictEqual([])
  expect(mockRpc.invocations).toStrictEqual([
    ['Viewlet.hide', 12],
    ['Viewlet.dispose', 12, true],
  ])
})
