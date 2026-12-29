import { expect, jest, test } from '@jest/globals'
import { PlatformType } from '@lvce-editor/constants'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { PanelState } from '../src/parts/PanelState/PanelState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { loadContent } from '../src/parts/Load/Load.ts'
import { createPanelViews } from '../test-utils/PanelViewTestHelpers.ts'

const createState = (): PanelState => ({
  ...createDefaultState(),
  childUid: 12,
  currentViewletId: 'Ports',
  height: 200,
  views: createPanelViews('Problems', 'Ports'),
  width: 300,
})

test('loadContent falls back to Problems when restoring Ports in a local workspace', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Application.execute': async () => {},
    'Layout.createPanelViewlet': async () => {},
    'SaveState.saveViewletStateWithStorageId': async () => {},
    'Viewlet.dispose': async () => {},
  })
  const random = jest.spyOn(Math, 'random').mockReturnValue(42)

  try {
    const result = await loadContent(createState(), { currentViewletId: 'Ports' }, 'file:///workspace')

    expect(result).toMatchObject({
      currentViewletId: 'Problems',
      selectedIndex: 0,
      views: createPanelViews('Problems', 'Output', 'Debug Console', 'Terminals'),
    })
  } finally {
    random.mockRestore()
  }
  expect(mockRpc.invocations).toContainEqual([
    'Application.execute',
    'app',
    'Layout.createPanelViewlet',
    'Problems',
    42,
    42,
    42,
    expect.any(Object),
    '',
    false,
  ])
})

test('loadContent preserves Ports in a remote ssh workspace', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Application.execute': async () => {},
    'Layout.createPanelViewlet': async () => {},
    'SaveState.saveViewletStateWithStorageId': async () => {},
    'Viewlet.dispose': async () => {},
  })
  const random = jest.spyOn(Math, 'random').mockReturnValue(42)

  try {
    const result = await loadContent(createState(), { currentViewletId: 'Ports' }, 'remote-ssh://host/workspace')

    expect(result).toMatchObject({
      currentViewletId: 'Ports',
      selectedIndex: 4,
      views: createPanelViews('Problems', 'Output', 'Debug Console', 'Terminals', 'Ports'),
    })
  } finally {
    random.mockRestore()
  }
  expect(mockRpc.invocations).toContainEqual([
    'Application.execute',
    'app',
    'Layout.createPanelViewlet',
    'Ports',
    42,
    42,
    42,
    expect.any(Object),
    '',
    false,
  ])
})

test('loadContent falls back to Problems when restoring Terminals on web', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Application.execute': async () => {},
    'Layout.createPanelViewlet': async () => {},
    'SaveState.saveViewletStateWithStorageId': async () => {},
    'Viewlet.dispose': async () => {},
  })
  const random = jest.spyOn(Math, 'random').mockReturnValue(42)

  try {
    const state = { ...createState(), platform: PlatformType.Web }
    const result = await loadContent(state, { currentViewletId: 'Terminals' }, 'file:///workspace')

    expect(result).toMatchObject({
      availableViews: createPanelViews('Problems', 'Output', 'Debug Console'),
      currentViewletId: 'Problems',
      selectedIndex: 0,
      views: createPanelViews('Problems', 'Output', 'Debug Console'),
    })
  } finally {
    random.mockRestore()
  }
  expect(mockRpc.invocations).toContainEqual([
    'Application.execute',
    'app',
    'Layout.createPanelViewlet',
    'Problems',
    42,
    42,
    42,
    expect.any(Object),
    '',
    false,
  ])
})

test('loadContent restores Ports in a devcontainer workspace', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Application.execute': async () => {},
    'Layout.createPanelViewlet': async () => {},
    'SaveState.saveViewletStateWithStorageId': async () => {},
    'Viewlet.dispose': async () => {},
  })
  const random = jest.spyOn(Math, 'random').mockReturnValue(42)

  try {
    const result = await loadContent(createState(), { currentViewletId: 'Ports' }, 'devcontainers:///workspace')

    expect(result).toMatchObject({
      currentViewletId: 'Ports',
      selectedIndex: 4,
      views: createPanelViews('Problems', 'Output', 'Debug Console', 'Terminals', 'Ports'),
    })
  } finally {
    random.mockRestore()
  }
  expect(mockRpc.invocations).toContainEqual([
    'Application.execute',
    'app',
    'Layout.createPanelViewlet',
    'Ports',
    42,
    42,
    42,
    expect.any(Object),
    '',
    false,
  ])
})

test('loadContent updates Ports availability across workspace changes', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Application.execute': async () => {},
    'Layout.createPanelViewlet': async () => {},
    'SaveState.saveViewletStateWithStorageId': async () => {},
    'Viewlet.dispose': async () => {},
  })
  const random = jest.spyOn(Math, 'random').mockReturnValue(42)

  try {
    const local = await loadContent(createState(), undefined, 'file:///workspace')
    const devcontainer = await loadContent(local, undefined, 'devcontainers:///workspace')
    const repeatedDevcontainerChange = await loadContent(devcontainer, undefined, 'devcontainers:///workspace')
    const returnedToLocal = await loadContent(repeatedDevcontainerChange, undefined, 'file:///workspace')

    expect(local.availableViews.some((view) => view.id === 'Ports')).toBe(false)
    expect(devcontainer.availableViews.some((view) => view.id === 'Ports')).toBe(true)
    expect(repeatedDevcontainerChange.availableViews.filter((view) => view.id === 'Ports')).toHaveLength(1)
    expect(returnedToLocal.availableViews.some((view) => view.id === 'Ports')).toBe(false)
    expect(returnedToLocal.currentViewletId).toBe('Problems')
  } finally {
    random.mockRestore()
  }
  // Only the fallback from Ports to Problems replaces the visible view.
  expect(mockRpc.invocations.filter(([method]) => method === 'Application.execute')).toHaveLength(1)
})

test('loadContent restores hidden panel views and selects a visible view', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Application.execute': async () => {},
    'Layout.createPanelViewlet': async () => {},
    'SaveState.saveViewletStateWithStorageId': async () => {},
    'Viewlet.dispose': async () => {},
  })
  const random = jest.spyOn(Math, 'random').mockReturnValue(42)

  try {
    const result = await loadContent(createState(), { currentViewletId: 'Output', hiddenViews: ['Problems', 'Output'] }, 'file:///workspace')

    expect(result).toMatchObject({
      availableViews: createPanelViews('Problems', 'Output', 'Debug Console', 'Terminals'),
      currentViewletId: 'Debug Console',
      hiddenViews: ['Problems', 'Output'],
      selectedIndex: 0,
      views: createPanelViews('Debug Console', 'Terminals'),
    })
  } finally {
    random.mockRestore()
  }
  expect(mockRpc.invocations).toContainEqual([
    'Application.execute',
    'app',
    'Layout.createPanelViewlet',
    'Debug Console',
    42,
    42,
    42,
    expect.any(Object),
    '',
    false,
  ])
})

test.each([undefined, {}])('workspace refresh keeps the visible Output panel and hidden views without saved preferences: %p', async (savedState) => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Application.execute': async () => {},
    'Layout.createPanelViewlet': async () => {},
    'SaveState.saveViewletStateWithStorageId': async () => {},
    'Viewlet.dispose': async () => {},
  })
  const state = { ...createState(), currentViewletId: 'Output', hiddenViews: ['Debug Console'] }
  const result = await loadContent(state, savedState, 'codespaces://happy-cat/workspaces/project')
  expect(result.currentViewletId).toBe('Output')
  expect(result.views.some((view) => view.id === 'Ports')).toBe(true)
  expect(result.views.some((view) => view.id === 'Debug Console')).toBe(false)
  expect(result.hiddenViews).toStrictEqual(['Debug Console'])
  expect(result.childUid).toBe(12)
  expect(result.selectedIndex).toBe(1)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('explicit saved panel selection takes precedence over the current panel', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Application.execute': async () => {},
    'Layout.createPanelViewlet': async () => {},
    'SaveState.saveViewletStateWithStorageId': async () => {},
    'Viewlet.dispose': async () => {},
  })
  const result = await loadContent(
    { ...createState(), currentViewletId: 'Output' },
    { currentViewletId: 'Problems', hiddenViews: [] },
    'codespaces://happy-cat/workspaces/project',
  )
  expect(result.currentViewletId).toBe('Problems')
  expect(mockRpc.invocations).toContainEqual([
    'Application.execute',
    'app',
    'Layout.createPanelViewlet',
    'Problems',
    expect.any(Number),
    expect.any(Number),
    expect.any(Number),
    expect.any(Object),
    '',
    false,
  ])
})

test('loadContent opens the default view when the panel has no view yet', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Application.execute': async () => {},
    'Layout.createPanelViewlet': async () => {},
    'SaveState.saveViewletStateWithStorageId': async () => {},
    'Viewlet.dispose': async () => {},
  })
  const { childUid } = createDefaultState()
  const result = await loadContent({ ...createState(), childUid, currentViewletId: 'Problems' }, undefined, 'file:///workspace')
  expect(result.currentViewletId).toBe('Problems')
  expect(mockRpc.invocations.filter(([method]) => method === 'Application.execute')).toHaveLength(1)
})
