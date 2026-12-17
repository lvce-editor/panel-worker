import type { PanelState } from '../PanelState/PanelState.ts'
import * as ChildTitles from '../ChildTitles/ChildTitles.ts'
import { createSideBarViewlet } from '../CreateSideBarViewlet/CreateSideBarViewlet.ts'
import { disposeViewlet } from '../DisposeViewlet/DisposeViewlet.ts'
import * as GetContentDimensions from '../GetContentDimensions/GetContentDimensions.ts'
import { getDefaultHeaderHeight } from '../GetDefaultHeaderHeight/GetDefaultHeaderHeight.ts'
import { getSideBarViewInfo } from '../GetSideBarViewInfo/GetSideBarViewInfo.ts'
import { getSideBarViewTitle } from '../GetSideBarViewTitle/GetSideBarViewTitle.ts'
import * as GetUid from '../GetUid/GetUid.ts'
import * as PanelStates from '../PanelStates/PanelStates.ts'
import * as PendingDisposals from '../PendingDisposals/PendingDisposals.ts'
import * as SaveViewletState from '../SaveViewletState/SaveViewletState.ts'
import * as SideBarRequests from '../SideBarRequests/SideBarRequests.ts'

export interface OpenSideBarViewletOptions {
  readonly args?: readonly unknown[]
  readonly focus?: boolean
  readonly restore?: boolean
}

const getDisplayedChildUid = (state: PanelState): number => {
  const { childUid, uid } = state
  // Commands can overlap: dispose whichever view is displayed when this request commits.
  const latest = PanelStates.get(uid)
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- the registry returns undefined for a uid without stored state
  return latest ? latest.newState.childUid : childUid
}

export const openSideBarViewlet = async (state: PanelState, moduleId: string, options: OpenSideBarViewletOptions = {}): Promise<PanelState> => {
  const { args = [], focus = false, restore = true } = options
  const { applicationId, childUid: currentChildUid, currentViewletId, uid, viewType } = state
  const requestId = SideBarRequests.start(uid)
  const savePromise = restore ? SaveViewletState.saveViewletState(currentChildUid, currentViewletId) : Promise.resolve()
  try {
    const viewInfo = await getSideBarViewInfo(moduleId, applicationId)
    if (!SideBarRequests.isLatest(uid, requestId)) {
      return state
    }
    const headerHeight = viewInfo.showHeader ? getDefaultHeaderHeight(viewType) : 0
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- only reads dimensions; the SideBarRequests.isLatest check above discards superseded requests
    const childDimensions = GetContentDimensions.getContentDimensions({ ...state, headerHeight })
    const childUid = GetUid.getUid()
    const actionsUid = GetUid.getUid()
    await createSideBarViewlet(moduleId, childUid, actionsUid, childDimensions, focus, args, restore, uid, applicationId)
    const viewTitle = await getSideBarViewTitle(childUid, applicationId)
    if (!SideBarRequests.isLatest(uid, requestId)) {
      // A newer view replaced this one while it was loading; it was never displayed.
      ChildTitles.remove(childUid)
      await disposeViewlet(childUid)
      return state
    }
    const displayedChildUid = getDisplayedChildUid(state)
    if (displayedChildUid > 0) {
      PendingDisposals.add(uid, displayedChildUid)
      ChildTitles.remove(displayedChildUid)
    }
    return {
      // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- wrapCommand commits this result; SideBarRequests.isLatest discards superseded requests
      ...state,
      actionsUid,
      childUid,
      currentViewletId: moduleId,
      extensionId: viewInfo.extensionId,
      headerHeight,
      initial: false,
      title: ChildTitles.get(childUid) ?? viewTitle,
    }
  } finally {
    await savePromise
  }
}
