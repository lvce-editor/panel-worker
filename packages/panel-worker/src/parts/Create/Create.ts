import type { PanelState } from '../PanelState/PanelState.ts'
import { getDefaultHeaderHeight } from '../GetDefaultHeaderHeight/GetDefaultHeaderHeight.ts'
import { set } from '../PanelStates/PanelStates.ts'
import * as PanelViewType from '../PanelViewType/PanelViewType.ts'

export const create = (
  uid: number,
  uri: string,
  x: number,
  y: number,
  width: number,
  height: number,
  platform: number,
  assetDir: string,
  applicationId?: string,
  viewType?: string,
): void => {
  const normalizedViewType = PanelViewType.normalize(viewType)
  const state: PanelState = {
    ...(applicationId !== undefined && { applicationId }),
    actionsUid: 0,
    assetDir,
    availableViews: [],
    badgeCounts: {},
    childUid: 0,
    currentViewletId: '',
    errorCount: 0,
    extensionId: '',
    headerHeight: getDefaultHeaderHeight(normalizedViewType),
    height,
    hiddenViews: [],
    initial: true,
    maximized: false,
    platform,
    selectedIndex: -1,
    tabs: [],
    title: '',
    uid,
    views: [],
    viewType: normalizedViewType,
    warningCount: 0,
    width,
    x,
    y,
  }
  set(uid, state, state)
}
