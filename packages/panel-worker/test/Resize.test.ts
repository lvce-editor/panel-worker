import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { PanelState } from '../src/parts/PanelState/PanelState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as Resize from '../src/parts/Resize/Resize.ts'
import { createPanelViews } from '../test-utils/PanelViewTestHelpers.ts'

test('resize should merge dimensions into state and call Viewlet.resize', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.resize': async () => {
      return []
    },
  })
  const state: PanelState = {
    ...createDefaultState(),
    actionsUid: 1,
    assetDir: '/assets',
    badgeCounts: {},
    childUid: 7,
    currentViewletId: 'test-viewlet',
    errorCount: 0,
    height: 100,
    initial: false,
    platform: 0,
    selectedIndex: 0,
    uid: 1,
    views: createPanelViews('PROBLEMS'),
    warningCount: 0,
    width: 100,
    x: 10,
    y: 20,
  }
  const dimensions = { height: 480, width: 640 }

  const result = await Resize.resize(state, dimensions)

  expect(result).toStrictEqual({
    ...state,
    ...dimensions,
  })
  expect(result).not.toBe(state)
  expect(mockRpc.invocations).toStrictEqual([['Viewlet.resize', 7, dimensions]])
})

test('resize should keep unrelated fields unchanged', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.resize': async () => {
      return []
    },
  })
  const state: PanelState = {
    ...createDefaultState(),
    actionsUid: 1,
    assetDir: '/assets',
    badgeCounts: {},
    childUid: 5,
    currentViewletId: 'abc',
    errorCount: 0,
    height: 200,
    initial: false,
    platform: 0,
    selectedIndex: 2,
    uid: 1,
    views: createPanelViews('PROBLEMS', 'OUTPUT'),
    warningCount: 0,
    width: 300,
    x: 10,
    y: 20,
  }
  const dimensions = { x: 50, y: 75 }

  const result = await Resize.resize(state, dimensions)

  expect(result.currentViewletId).toBe('abc')
  expect(result.selectedIndex).toBe(2)
  expect(result.views).toStrictEqual(createPanelViews('PROBLEMS', 'OUTPUT'))
  expect(result.x).toBe(50)
  expect(result.y).toBe(75)
  expect(mockRpc.invocations).toStrictEqual([['Viewlet.resize', 5, dimensions]])
})

test('resize should apply the panel view resize commands', async () => {
  const childCommands = [['Viewlet.commitPending', 7, 3]]
  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.applyCommands': async () => {},
    'Viewlet.resize': async () => childCommands,
  })
  const state: PanelState = {
    ...createDefaultState(),
    childUid: 7,
    uid: 1,
    views: createPanelViews('PROBLEMS'),
  }
  const dimensions = { height: 480, width: 640 }

  await Resize.resize(state, dimensions)

  expect(mockRpc.invocations).toStrictEqual([
    ['Viewlet.resize', 7, dimensions],
    ['Viewlet.applyCommands', childCommands],
  ])
})
