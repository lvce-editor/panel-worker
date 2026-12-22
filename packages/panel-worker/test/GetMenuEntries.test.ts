import { expect, test } from '@jest/globals'
import { MenuEntryId, MenuItemFlags } from '@lvce-editor/constants'
import type { ContextMenuProps } from '../src/parts/ContextMenuProps/ContextMenuProps.ts'
import type { MenuEntry } from '../src/parts/MenuEntry/MenuEntry.ts'
import type { PanelState } from '../src/parts/PanelState/PanelState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getMenuEntries } from '../src/parts/GetMenuEntries/GetMenuEntries.ts'
import { createPanelView, createPanelViews } from '../test-utils/PanelViewTestHelpers.ts'

test('getMenuEntries returns panel tab context menu entries', () => {
  const state: PanelState = {
    ...createDefaultState(),
    availableViews: createPanelViews('Problems', 'Output', 'Debug Console', 'Terminals'),
    currentViewletId: 'Problems',
    views: createPanelViews('Problems', 'Output', 'Debug Console', 'Terminals'),
  }
  const props: ContextMenuProps = {
    menuId: MenuEntryId.Tab,
  }

  const result: readonly MenuEntry[] = getMenuEntries(state, props)

  expect(result).toHaveLength(7)
  expect(result[0]).toStrictEqual({
    args: ['Problems'],
    command: 'Panel.toggleViewVisibility',
    flags: MenuItemFlags.Checked,
    id: 'panelTab.Problems',
    label: 'Problems',
  })
  expect(result[1].flags).toBe(MenuItemFlags.Checked)
  expect(result[2].flags).toBe(MenuItemFlags.Checked)
  expect(result[3].flags).toBe(MenuItemFlags.Checked)
  expect(result[5]).toStrictEqual({
    command: 'Layout.maximizePanel',
    flags: MenuItemFlags.None,
    id: 'panel.maximize',
    label: 'Maximize Panel',
  })
  expect(result[6]).toStrictEqual({
    command: 'Layout.hidePanel',
    flags: MenuItemFlags.None,
    id: 'panel.hide',
    label: 'Hide Panel',
  })
})

test('getMenuEntries returns empty array for unsupported menu id', () => {
  const state: PanelState = {
    ...createDefaultState(),
  }
  const props = {
    menuId: MenuEntryId.Main,
  } as unknown as ContextMenuProps

  const result = getMenuEntries(state, props)

  expect(result).toStrictEqual([])
})

test('getMenuEntries uses the view ID for commands and the view name for labels', () => {
  const extensionView = createPanelView('publisher.extension-view', 'Extension View', 'extension')
  const state: PanelState = {
    ...createDefaultState(),
    availableViews: [extensionView],
    views: [extensionView],
  }
  const props: ContextMenuProps = { menuId: MenuEntryId.Tab }

  expect(getMenuEntries(state, props)[0]).toStrictEqual({
    args: ['publisher.extension-view'],
    command: 'Panel.toggleViewVisibility',
    flags: MenuItemFlags.Checked,
    id: 'panelTab.publisher.extension-view',
    label: 'Extension View',
  })
})
