import { expect, jest, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { openViewlet } from '../src/parts/OpenViewlet/OpenViewlet.ts'
import * as PendingDisposals from '../src/parts/PendingDisposals/PendingDisposals.ts'
import { createPanelViews } from '../test-utils/PanelViewTestHelpers.ts'

test('openViewlet saves the active child before creating its replacement', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Application.execute': async () => {},
    'Layout.createPanelViewlet': async () => {},
    'SaveState.saveViewletStateWithStorageId': async () => {},
    'Viewlet.dispose': async () => {},
  })
  const random = jest.spyOn(Math, 'random').mockReturnValue(42)
  const state = {
    ...createDefaultState(),
    childUid: 12,
    currentViewletId: 'Problems',
    height: 200,
    views: createPanelViews('Problems', 'Output'),
    width: 300,
  }

  try {
    await openViewlet(state, 'Output')
  } finally {
    random.mockRestore()
  }

  expect(mockRpc.invocations[0]).toStrictEqual(['SaveState.saveViewletStateWithStorageId', 12, 'Problems'])
  expect(mockRpc.invocations[1].slice(0, 4)).toStrictEqual(['Application.execute', 'app', 'Layout.createPanelViewlet', 'Output'])
  expect(mockRpc.invocations).toHaveLength(2)
  const { uid } = state
  expect(PendingDisposals.take(uid)).toStrictEqual([12])
})

test('openViewlet does not dispose a missing active child', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Application.execute': async () => {},
    'Layout.createPanelViewlet': async () => {},
  })
  const state = {
    ...createDefaultState(),
    views: createPanelViews('Problems'),
  }

  await openViewlet(state, 'Problems')

  expect(mockRpc.invocations).toHaveLength(1)
  expect(mockRpc.invocations[0].slice(0, 4)).toStrictEqual(['Application.execute', 'app', 'Layout.createPanelViewlet', 'Problems'])
})

test('openViewlet ignores views that are not available', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Application.execute': async () => {},
    'Layout.createPanelViewlet': async () => {},
    'SaveState.saveViewletStateWithStorageId': async () => {},
  })
  const state = {
    ...createDefaultState(),
    currentViewletId: 'Problems',
    views: createPanelViews('Problems', 'Output'),
  }

  const result = await openViewlet(state, 'Ports')

  expect(result).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('creates a child in the panel application so it inherits extension services', async () => {
  using rpc = RendererWorker.registerMockRpc({ 'Application.execute': async () => {} })
  const state = { ...createDefaultState(), applicationId: 'preview', views: createPanelViews('Output') }
  await openViewlet(state, 'Output')
  expect(rpc.invocations).toHaveLength(1)
  expect(rpc.invocations[0].slice(0, 4)).toStrictEqual(['Application.execute', 'preview', 'Layout.createPanelViewlet', 'Output'])
})
