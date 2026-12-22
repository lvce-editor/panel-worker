import { expect, test } from '@jest/globals'
import * as GetContentDimensions from '../src/parts/GetContentDimensions/GetContentDimensions.ts'
import { createPanelViews } from '../test-utils/PanelViewTestHelpers.ts'

test('getContentDimensions should derive bounds from header height in state', () => {
  const result = GetContentDimensions.getContentDimensions({
    actionsUid: 0,
    applicationId: 'app',
    assetDir: '',
    availableViews: createPanelViews(),
    badgeCounts: {},
    childUid: 0,
    currentViewletId: '',
    errorCount: 0,
    extensionId: '',
    headerHeight: 35,
    height: 200,
    hiddenViews: [],
    initial: false,
    maximized: false,
    platform: 0,
    selectedIndex: -1,
    tabs: [],
    title: '',
    uid: 1,
    views: createPanelViews(),
    viewType: 'panel',
    warningCount: 0,
    width: 300,
    x: 10,
    y: 20,
  })

  expect(result).toStrictEqual({
    height: 165,
    width: 300,
    x: 10,
    y: 55,
  })
})
