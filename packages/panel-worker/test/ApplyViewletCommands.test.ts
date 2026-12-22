import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { applyViewletCommands } from '../src/parts/ApplyViewletCommands/ApplyViewletCommands.ts'

test('applyViewletCommands applies non-empty commands', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.applyCommands': async () => {},
  })
  await applyViewletCommands([['Viewlet.commitPending', 5, 1]])
  expect(mockRpc.invocations).toStrictEqual([['Viewlet.applyCommands', [['Viewlet.commitPending', 5, 1]]]])
})

test('applyViewletCommands skips empty commands', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})
  await applyViewletCommands([])
  await applyViewletCommands(undefined)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('applyViewletCommands tolerates renderer workers without Viewlet.applyCommands', async () => {
  using _mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.applyCommands': async () => {
      throw new Error('Command "Viewlet.applyCommands" not found (renderer worker)')
    },
  })
  await expect(applyViewletCommands([['Viewlet.commitPending', 5, 1]])).resolves.toBeUndefined()
})

test('applyViewletCommands rethrows other errors', async () => {
  using _mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.applyCommands': async () => {
      throw new Error('renderer process closed')
    },
  })
  await expect(applyViewletCommands([['Viewlet.commitPending', 5, 1]])).rejects.toThrow('renderer process closed')
})
