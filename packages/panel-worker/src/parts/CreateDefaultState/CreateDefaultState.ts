import type { PanelState } from '../PanelState/PanelState.ts'
import * as PanelViewType from '../PanelViewType/PanelViewType.ts'

export const createDefaultState = (): PanelState => {
  return {
    actionsUid: 0,
    applicationId: 'app',
    assetDir: '',
    availableViews: [],
    badgeCounts: {},
    childUid: 0,
    currentViewletId: '',
    errorCount: 0,
    extensionId: '',
    headerHeight: 35,
    height: 0,
    hiddenViews: [],
    initial: true,
    maximized: false,
    platform: 0,
    selectedIndex: -1,
    tabs: [],
    title: '',
    uid: 0,
    views: [],
    viewType: PanelViewType.Panel,
    warningCount: 0,
    width: 0,
    x: 0,
    y: 0,
  }
}
