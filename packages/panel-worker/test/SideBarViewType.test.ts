import { expect, jest, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { PanelState } from '../src/parts/PanelState/PanelState.ts'
import * as Create from '../src/parts/Create/Create.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { getSecondarySideBarDom, getSideBarDom } from '../src/parts/GetSideBarDom/GetSideBarDom.ts'
import {
  handleSecondarySideBarViewletChange,
  handleSideBarViewletChange,
} from '../src/parts/HandleSideBarViewletChange/HandleSideBarViewletChange.ts'
import { loadContent } from '../src/parts/Load/Load.ts'
import { openSideBarViewlet } from '../src/parts/OpenSideBarViewlet/OpenSideBarViewlet.ts'
import { openViewlet } from '../src/parts/OpenViewlet/OpenViewlet.ts'
import * as PanelStates from '../src/parts/PanelStates/PanelStates.ts'
import * as PendingDisposals from '../src/parts/PendingDisposals/PendingDisposals.ts'
import { renderItems } from '../src/parts/RenderItems/RenderItems.ts'
import { resize } from '../src/parts/Resize/Resize.ts'

const createSideBarState = (overrides: Partial<PanelState> = {}): PanelState => ({
  ...createDefaultState(),
  height: 500,
  initial: false,
  uid: 1000 + Math.floor(Math.random() * 1_000_000),
  viewType: 'sideBar',
  width: 300,
  x: 50,
  y: 30,
  ...overrides,
})

// Side bar states carry an applicationId, so layout commands go through Application.execute.
// Forward those calls to the mocked commands so their results are still produced.
type MockCommand = (...args: readonly never[]) => Promise<unknown>

const withApplicationExecute = (commands: Readonly<Record<string, MockCommand>>): Readonly<Record<string, MockCommand>> => ({
  ...commands,
  'Application.execute': async (_applicationId: string, method: string, ...params: readonly never[]): Promise<unknown> =>
    method in commands ? commands[method](...params) : undefined,
})

test('create stores the view type and uses a hidden header for the secondary side bar', () => {
  Create.create(501, '', 0, 0, 100, 100, 0, '', 'app', 'secondarySideBar')
  Create.create(502, '', 0, 0, 100, 100, 0, '', 'app', 'sideBar')
  Create.create(503, '', 0, 0, 100, 100, 0, '', 'app', 'unknown')
  expect(PanelStates.get(501).newState).toMatchObject({ headerHeight: 0, viewType: 'secondarySideBar' })
  expect(PanelStates.get(502).newState).toMatchObject({ headerHeight: 35, viewType: 'sideBar' })
  expect(PanelStates.get(503).newState).toMatchObject({ headerHeight: 35, viewType: 'panel' })
})

test('getSideBarDom renders the title area, actions and the active view', () => {
  const state = createSideBarState({ actionsUid: 7, childUid: 8, currentViewletId: 'Explorer', headerHeight: 35 })
  expect(getSideBarDom(state)).toStrictEqual([
    { childCount: 2, className: 'SideBar', type: 4 },
    { childCount: 2, className: 'SideBarTitleArea', type: 4 },
    { childCount: 1, className: 'SideBarTitleAreaTitle', type: 22 },
    { childCount: 0, text: 'Explorer', type: 12 },
    { type: 100, uid: 7 },
    { type: 100, uid: 8 },
  ])
})

test('getSideBarDom prefers the view title and omits a hidden header', () => {
  const withTitle = createSideBarState({ childUid: 8, currentViewletId: 'ext.view', headerHeight: 35, title: 'My View' })
  expect(getSideBarDom(withTitle)[3]).toMatchObject({ text: 'My View' })
  const withoutHeader = createSideBarState({ childUid: 8, headerHeight: 0 })
  expect(getSideBarDom(withoutHeader)).toStrictEqual([
    { childCount: 1, className: 'SideBar', type: 4 },
    { type: 100, uid: 8 },
  ])
})

test('getSecondarySideBarDom renders the active view followed by a close button', () => {
  expect(getSecondarySideBarDom(createSideBarState({ childUid: 9, viewType: 'secondarySideBar' }))).toStrictEqual([
    { childCount: 2, className: 'SideBar SecondarySideBar', type: 4 },
    { type: 100, uid: 9 },
    {
      ariaLabel: 'Close Secondary Side Bar',
      childCount: 1,
      className: 'IconButton SecondarySideBarCloseButton',
      onClick: DomEventListenerFunctions.HandleClickCloseSecondarySideBar,
      title: 'Close Secondary Side Bar',
      type: VirtualDomElements.Button,
    },
    { childCount: 0, className: 'MaskIcon MaskIconClose', type: VirtualDomElements.Div },
  ])
})

test('renderItems selects the DOM by view type', () => {
  const sideBar = createSideBarState({ childUid: 8, headerHeight: 0 })
  expect(renderItems(sideBar, sideBar)[0]).toMatchObject({ className: 'SideBar' })
  const secondary = createSideBarState({ childUid: 8, viewType: 'secondarySideBar' })
  expect(renderItems(secondary, secondary)[0]).toMatchObject({ className: 'SideBar SecondarySideBar' })
  const panel = { ...createDefaultState(), initial: false }
  expect(renderItems(panel, panel)[0]).toMatchObject({ className: 'Panel' })
})

test('openSideBarViewlet creates the view below the title area and retires the previous view', async () => {
  using mockRpc = RendererWorker.registerMockRpc(
    withApplicationExecute({
      'Layout.createSideBarViewlet': async () => {},
      'Layout.getSideBarViewInfo': async () => ({ extensionId: '', showHeader: true }),
      'Layout.getSideBarViewTitle': async () => '',
      'SaveState.saveViewletStateWithStorageId': async () => {},
    }),
  )
  const state = createSideBarState({ childUid: 12, currentViewletId: 'Explorer', uid: 900 })
  const random = jest.spyOn(Math, 'random').mockReturnValueOnce(21).mockReturnValueOnce(22)
  let result: PanelState
  try {
    result = await openSideBarViewlet(state, 'Search')
  } finally {
    random.mockRestore()
  }
  expect(result).toMatchObject({ actionsUid: 22, childUid: 21, currentViewletId: 'Search', headerHeight: 35, title: '' })
  expect(mockRpc.invocations).toStrictEqual([
    ['SaveState.saveViewletStateWithStorageId', 12, 'Explorer'],
    ['Application.execute', 'app', 'Layout.getSideBarViewInfo', 'Search'],
    ['Application.execute', 'app', 'Layout.createSideBarViewlet', 'Search', 21, 22, { height: 465, width: 300, x: 50, y: 65 }, false, [], true, 900],
    ['Application.execute', 'app', 'Layout.getSideBarViewTitle', 21],
  ])
  expect(PendingDisposals.take(900)).toStrictEqual([12])
})

test('openSideBarViewlet uses the full height and title of extension views without a header', async () => {
  using mockRpc = RendererWorker.registerMockRpc(
    withApplicationExecute({
      'Layout.createSideBarViewlet': async () => {},
      'Layout.getSideBarViewInfo': async () => ({ extensionId: 'test.extension', showHeader: false }),
      'Layout.getSideBarViewTitle': async () => 'Custom',
    }),
  )
  const state = createSideBarState()
  const result = await openSideBarViewlet(state, 'test.view', { restore: false })
  expect(result).toMatchObject({ currentViewletId: 'test.view', extensionId: 'test.extension', headerHeight: 0, title: 'Custom' })
  expect(mockRpc.invocations[1][6]).toStrictEqual({ height: 500, width: 300, x: 50, y: 30 })
})

test('openSideBarViewlet disposes a view that finished loading after a newer request', async () => {
  const firstCreate = Promise.withResolvers<void>()
  const firstCreateStarted = Promise.withResolvers<void>()
  const createCalls: number[] = []
  using mockRpc = RendererWorker.registerMockRpc(
    withApplicationExecute({
      'Layout.createSideBarViewlet': async (_moduleId: string, childUid: number) => {
        createCalls.push(childUid)
        if (createCalls.length !== 1) {
          return
        }

        firstCreateStarted.resolve()
        await firstCreate.promise
      },
      'Layout.getSideBarViewInfo': async () => ({ showHeader: true }),
      'Layout.getSideBarViewTitle': async () => '',
      'Viewlet.applyCommands': async () => {},
      'Viewlet.dispose': async () => [['Viewlet.dispose', createCalls[0]]],
    }),
  )
  const state = createSideBarState()
  const first = openSideBarViewlet(state, 'Explorer', { restore: false })
  await firstCreateStarted.promise
  const second = await openSideBarViewlet(state, 'Search', { restore: false })
  firstCreate.resolve()
  const firstResult = await first
  expect(second.currentViewletId).toBe('Search')
  expect(firstResult).toBe(state)
  expect(mockRpc.invocations).toContainEqual(['Viewlet.dispose', createCalls[0], true])
  expect(mockRpc.invocations).toContainEqual(['Viewlet.applyCommands', [['Viewlet.dispose', createCalls[0]]]])
})

test('handleSideBarViewletChange only applies to the primary side bar', async () => {
  using mockRpc = RendererWorker.registerMockRpc(
    withApplicationExecute({
      'Layout.createSideBarViewlet': async () => {},
      'Layout.getSideBarViewInfo': async () => ({}),
      'Layout.getSideBarViewTitle': async () => '',
    }),
  )
  const panel = createDefaultState()
  expect(await handleSideBarViewletChange(panel, 'Search')).toBe(panel)
  const secondary = createSideBarState({ viewType: 'secondarySideBar' })
  expect(await handleSideBarViewletChange(secondary, 'Search')).toBe(secondary)
  const result = await handleSideBarViewletChange(createSideBarState(), 'References', false, 'file:///test.ts')
  expect(result.currentViewletId).toBe('References')
  expect(mockRpc.invocations.at(-2)?.[8]).toStrictEqual(['file:///test.ts'])
})

test('handleSecondarySideBarViewletChange ignores the active view', async () => {
  using mockRpc = RendererWorker.registerMockRpc(
    withApplicationExecute({
      'Layout.createSideBarViewlet': async () => {},
      'Layout.getSideBarViewInfo': async () => ({}),
      'Layout.getSideBarViewTitle': async () => '',
      'SaveState.saveViewletStateWithStorageId': async () => {},
    }),
  )
  const state = createSideBarState({ childUid: 4, currentViewletId: 'chat2.views.chat', viewType: 'secondarySideBar' })
  expect(await handleSecondarySideBarViewletChange(state, 'chat2.views.chat')).toBe(state)
  expect(await handleSecondarySideBarViewletChange(createSideBarState(), 'chat2.views.chat')).toMatchObject({ currentViewletId: '' })
  const result = await handleSecondarySideBarViewletChange(state, 'ComponentState')
  expect(result).toMatchObject({ currentViewletId: 'ComponentState', headerHeight: 0 })
  expect(mockRpc.invocations.at(-2)?.[2]).toBe('Layout.createSideBarViewlet')
})

test('loadContent opens the active side bar view from the layout', async () => {
  using mockRpc = RendererWorker.registerMockRpc(
    withApplicationExecute({
      'Layout.createSideBarViewlet': async () => {},
      'Layout.getActiveSecondarySideBarView': async () => '',
      'Layout.getActiveSideBarView': async () => 'Search',
      'Layout.getSideBarViewInfo': async () => ({}),
      'Layout.getSideBarViewTitle': async () => '',
    }),
  )
  expect(await loadContent(createSideBarState(), undefined)).toMatchObject({ currentViewletId: 'Search' })
  expect(await loadContent(createSideBarState(), undefined, '', 'Extensions')).toMatchObject({ currentViewletId: 'Extensions' })
  expect(await loadContent(createSideBarState(), { restore: false }, '', 'Extensions')).toMatchObject({ currentViewletId: 'Explorer' })
  expect(await loadContent(createSideBarState(), undefined, '', undefined, 'file:///a.ts')).toMatchObject({ currentViewletId: 'References' })
  expect(await loadContent(createSideBarState({ viewType: 'secondarySideBar' }), undefined)).toMatchObject({
    currentViewletId: 'chat2.views.chat',
  })
  expect(mockRpc.invocations.filter((invocation) => invocation.includes('Layout.getActiveSideBarView'))).toHaveLength(1)
})

test('loadContent keeps a view change requested while the active view is looked up', async () => {
  const activeView = Promise.withResolvers<string>()
  const lookupStarted = Promise.withResolvers<void>()
  using mockRpc = RendererWorker.registerMockRpc(
    withApplicationExecute({
      'Layout.createSideBarViewlet': async () => {},
      'Layout.getActiveSideBarView': async () => {
        lookupStarted.resolve()
        return activeView.promise
      },
      'Layout.getSideBarViewInfo': async () => ({ showHeader: true }),
      'Layout.getSideBarViewTitle': async () => '',
    }),
  )
  const state = createSideBarState()
  const load = loadContent(state, undefined)
  await lookupStarted.promise
  const changed = await handleSideBarViewletChange(state, 'Outline')
  activeView.resolve('Explorer')
  expect(await load).toBe(state)
  expect(changed).toMatchObject({ currentViewletId: 'Outline' })
  const created = mockRpc.invocations.filter((invocation) => invocation.includes('Layout.createSideBarViewlet'))
  expect(created).toHaveLength(1)
  expect(created[0][3]).toBe('Outline')
})

test('loadContent keeps a view change that is already opening in an empty side bar', async () => {
  const create = Promise.withResolvers<void>()
  const createStarted = Promise.withResolvers<void>()
  using mockRpc = RendererWorker.registerMockRpc(
    withApplicationExecute({
      'Layout.createSideBarViewlet': async () => {
        createStarted.resolve()
        await create.promise
      },
      'Layout.getActiveSideBarView': async () => 'Explorer',
      'Layout.getSideBarViewInfo': async () => ({ showHeader: true }),
      'Layout.getSideBarViewTitle': async () => '',
    }),
  )
  const state = createSideBarState()
  const change = handleSideBarViewletChange(state, 'Outline')
  await createStarted.promise
  expect(await loadContent(state, undefined)).toBe(state)
  create.resolve()
  expect(await change).toMatchObject({ currentViewletId: 'Outline' })
  expect(mockRpc.invocations.filter((invocation) => invocation.includes('Layout.getActiveSideBarView'))).toHaveLength(0)
})

test('loadContent reloads the active view of a side bar that already shows a view', async () => {
  using mockRpc = RendererWorker.registerMockRpc(
    withApplicationExecute({
      'Layout.createSideBarViewlet': async () => {},
      'Layout.getActiveSideBarView': async () => 'Search',
      'Layout.getSideBarViewInfo': async () => ({ showHeader: true }),
      'Layout.getSideBarViewTitle': async () => '',
      'SaveState.saveViewletStateWithStorageId': async () => {},
    }),
  )
  const opened = await openSideBarViewlet(createSideBarState(), 'Explorer')
  expect(await loadContent(opened, undefined)).toMatchObject({ currentViewletId: 'Search' })
  expect(mockRpc.invocations.filter((invocation) => invocation.includes('Layout.createSideBarViewlet'))).toHaveLength(2)
})

test('openViewlet delegates side bar view changes to the layout', async () => {
  using mockRpc = RendererWorker.registerMockRpc(
    withApplicationExecute({
      'Layout.openSecondarySideBarViewlet': async () => {},
      'Layout.openSideBarViewlet': async () => {},
      'Layout.showSecondarySideBar': async () => {},
    }),
  )
  const sideBar = createSideBarState()
  expect(await openViewlet(sideBar, 'Search', true, { query: 'x' })).toBe(sideBar)
  const secondary = createSideBarState({ viewType: 'secondarySideBar' })
  expect(await openViewlet(secondary, 'ComponentState')).toBe(secondary)
  expect(mockRpc.invocations).toStrictEqual([
    ['Layout.openSideBarViewlet', 'Search', true, { query: 'x' }],
    ['Layout.showSecondarySideBar'],
    ['Layout.openSecondarySideBarViewlet', 'ComponentState'],
  ])
})

test('resize places side bar views below the title area', async () => {
  using mockRpc = RendererWorker.registerMockRpc(
    withApplicationExecute({
      'Viewlet.resize': async () => [],
    }),
  )
  const state = createSideBarState({ childUid: 5, headerHeight: 35 })
  const result = await resize(state, { height: 600 })
  expect(result.height).toBe(600)
  expect(mockRpc.invocations).toStrictEqual([['Viewlet.resize', 5, { height: 565, width: 300, x: 50, y: 65 }]])
})

test('resize applies the side bar view resize commands', async () => {
  // A direct-render view queues a transaction while resizing; it must be committed.
  const childCommands = [['Viewlet.commitPending', 5, 18]]
  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.applyCommands': async () => {},
    'Viewlet.resize': async () => childCommands,
  })
  const state = createSideBarState({ childUid: 5, headerHeight: 35 })
  await resize(state, { height: 600 })
  expect(mockRpc.invocations).toStrictEqual([
    ['Viewlet.resize', 5, { height: 565, width: 300, x: 50, y: 65 }],
    ['Viewlet.applyCommands', childCommands],
  ])
})

test('focus forwards focus to the active view', async () => {
  using mockRpc = RendererWorker.registerMockRpc(
    withApplicationExecute({
      'Explorer.focus': async () => {},
    }),
  )
  const { focus } = await import('../src/parts/Focus/Focus.ts')
  const empty = createSideBarState()
  expect(await focus(empty)).toBe(empty)
  await focus(createSideBarState({ childUid: 3, currentViewletId: 'Explorer' }))
  await focus(createSideBarState({ applicationId: 'preview', childUid: 3, currentViewletId: 'Explorer' }))
  expect(mockRpc.invocations).toStrictEqual([
    ['Application.execute', 'app', 'Explorer.focus'],
    ['Application.execute', 'preview', 'Explorer.focus'],
  ])
})

test('getters expose the active child and extension', async () => {
  const { getChildUid } = await import('../src/parts/GetChildUid/GetChildUid.ts')
  const { getCurrentExtensionId } = await import('../src/parts/GetCurrentExtensionId/GetCurrentExtensionId.ts')
  const state = createSideBarState({ childUid: 17, extensionId: 'test.extension' })
  expect(getChildUid(state)).toBe(17)
  expect(getCurrentExtensionId(state)).toBe('test.extension')
})

test('setChildTitle updates the title of the active view only', async () => {
  const { setChildTitle } = await import('../src/parts/SetChildTitle/SetChildTitle.ts')
  const state = createSideBarState({ childUid: 4, title: 'Old' })
  expect(setChildTitle(state, 4, 'New')).toMatchObject({ title: 'New' })
  expect(setChildTitle(state, 5, 'Other')).toBe(state)
  expect(setChildTitle(state, 4, 'Old')).toBe(state)
  expect(setChildTitle(state, 4, 1)).toBe(state)
})

test('openSideBarViewlet keeps a title reported while the view was loading', async () => {
  const { setChildTitle } = await import('../src/parts/SetChildTitle/SetChildTitle.ts')
  using mockRpc = RendererWorker.registerMockRpc(
    withApplicationExecute({
      'Layout.createSideBarViewlet': async (_moduleId: string, childUid: number) => {
        setChildTitle(createSideBarState(), childUid, 'Reported')
      },
      'Layout.getSideBarViewInfo': async () => ({}),
      'Layout.getSideBarViewTitle': async () => 'Initial',
    }),
  )
  const result = await openSideBarViewlet(createSideBarState(), 'ext.view', { restore: false })
  expect(result.title).toBe('Reported')
  expect(mockRpc.invocations).toHaveLength(3)
})
