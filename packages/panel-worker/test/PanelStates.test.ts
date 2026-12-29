import { afterEach, expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { PanelState } from '../src/parts/PanelState/PanelState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleProblemsSummaryChange } from '../src/parts/HandleProblemsSummaryChange/HandleProblemsSummaryChange.ts'
import { openViewlet } from '../src/parts/OpenViewlet/OpenViewlet.ts'
import * as PanelStates from '../src/parts/PanelStates/PanelStates.ts'
import { resize } from '../src/parts/Resize/Resize.ts'
import { createPanelViews } from '../test-utils/PanelViewTestHelpers.ts'

const uid = 1

const createState = (): PanelState => ({
  ...createDefaultState(),
  childUid: 7,
  currentViewletId: 'Problems',
  selectedIndex: 0,
  uid,
  views: createPanelViews('Problems', 'Output'),
})

const updateSummary = PanelStates.wrapCommand(handleProblemsSummaryChange)

const summary = (problemCount: number): { readonly hasEditor: boolean; readonly problemCount: number } => ({ hasEditor: true, problemCount })

afterEach(() => {
  PanelStates.clear()
})

test('a problems summary received while the panel is resized is kept', async () => {
  const { promise, resolve } = Promise.withResolvers<readonly unknown[]>()
  using _mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.resize': () => promise,
  })
  const state = createState()
  PanelStates.set(uid, state, state)

  const resizePromise = PanelStates.wrapCommand(resize)(uid, { height: 480, width: 640 })
  await updateSummary(uid, summary(1))
  resolve([])
  await resizePromise

  const { newState } = PanelStates.get(uid)
  expect(newState).toStrictEqual({ ...state, badgeCounts: { Problems: 1 }, height: 480, width: 640 })
})

test('a problems summary received while another view is opened is kept', async () => {
  const { promise, resolve } = Promise.withResolvers<void>()
  using _mockRpc = RendererWorker.registerMockRpc({
    'Application.execute': () => promise,
    'Viewlet.saveState': async () => {},
  })
  const state: PanelState = { ...createState(), badgeCounts: { Problems: 3 } }
  PanelStates.set(uid, state, state)

  const openPromise = PanelStates.wrapCommand(openViewlet)(uid, 'Output')
  await updateSummary(uid, summary(0))
  resolve()
  await openPromise

  const { newState } = PanelStates.get(uid)
  expect(newState.badgeCounts).toStrictEqual({ Problems: 0 })
  expect(newState.currentViewletId).toBe('Output')
  expect(newState.selectedIndex).toBe(1)
})

test('a command that changes badge counts commits them', async () => {
  const state = createState()
  PanelStates.set(uid, state, state)

  await updateSummary(uid, summary(2))
  expect(PanelStates.get(uid).newState.badgeCounts).toStrictEqual({ Problems: 2 })

  await updateSummary(uid, summary(0))
  expect(PanelStates.get(uid).newState.badgeCounts).toStrictEqual({ Problems: 0 })
})
