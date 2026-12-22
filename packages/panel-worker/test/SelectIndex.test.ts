import { expect, jest, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as SelectIndex from '../src/parts/SelectIndex/SelectIndex.ts'
import { createPanelViews } from '../test-utils/PanelViewTestHelpers.ts'

test('selectIndex focuses the selected panel view with the requested uri', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Application.execute': async () => {},
    'Layout.createPanelViewlet': async () => {},
  })
  const randomSpy = jest.spyOn(Math, 'random').mockReturnValueOnce(11).mockReturnValueOnce(22).mockReturnValueOnce(33)
  const state = {
    ...createDefaultState(),
    height: 200,
    views: createPanelViews('Problems', 'Terminals'),
    width: 300,
    x: 10,
    y: 20,
  }

  const result = await SelectIndex.selectIndex(state, 1, 'file:///workspace/folder')

  expect(mockRpc.invocations).toStrictEqual([
    [
      'Application.execute',
      'app',
      'Layout.createPanelViewlet',
      'Terminals',
      11,
      22,
      33,
      { height: 165, width: 300, x: 10, y: 55 },
      'file:///workspace/folder',
      true,
    ],
  ])
  expect(result).toMatchObject({
    childUid: 11,
    currentViewletId: 'Terminals',
    selectedIndex: 1,
  })
  randomSpy.mockRestore()
})

test('selectIndex ignores an unavailable index', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Application.execute': async () => {},
    'Layout.createPanelViewlet': async () => {},
  })
  const state = {
    ...createDefaultState(),
    views: createPanelViews('Problems', 'Terminals'),
  }

  const result = await SelectIndex.selectIndex(state, 2)

  expect(result).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})
