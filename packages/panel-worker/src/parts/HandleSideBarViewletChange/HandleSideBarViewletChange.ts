import type { PanelState } from '../PanelState/PanelState.ts'
import { openSideBarViewlet } from '../OpenSideBarViewlet/OpenSideBarViewlet.ts'
import * as PanelViewType from '../PanelViewType/PanelViewType.ts'
import * as SideBarDefaults from '../SideBarDefaults/SideBarDefaults.ts'

export const handleSideBarViewletChange = (
  state: PanelState,
  moduleId: unknown,
  restore = true,
  fileReferenceUri?: string,
): Promise<PanelState> | PanelState => {
  const { viewType } = state
  if (viewType !== PanelViewType.SideBar) {
    return state
  }
  const id = typeof moduleId === 'string' ? moduleId : SideBarDefaults.sideBarViewId
  if (!id) {
    return state
  }
  return openSideBarViewlet(state, id, {
    args: fileReferenceUri === undefined ? [] : [fileReferenceUri],
    restore,
  })
}

const isViewId = (value: unknown): value is string => {
  return typeof value === 'string' && value !== ''
}

export const handleSecondarySideBarViewletChange = (state: PanelState, moduleId: unknown): Promise<PanelState> | PanelState => {
  const { childUid, currentViewletId, viewType } = state
  if (viewType !== PanelViewType.SecondarySideBar || !isViewId(moduleId)) {
    return state
  }
  if (moduleId === currentViewletId && childUid > 0) {
    return state
  }
  return openSideBarViewlet(state, moduleId)
}
