import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { PanelState } from '../PanelState/PanelState.ts'
import { createViewlet } from '../CreateViewlet/CreateViewlet.ts'
import * as GetContentDimensions from '../GetContentDimensions/GetContentDimensions.ts'
import * as GetUid from '../GetUid/GetUid.ts'
import * as PanelViewType from '../PanelViewType/PanelViewType.ts'
import * as PendingDisposals from '../PendingDisposals/PendingDisposals.ts'
import * as SaveViewletState from '../SaveViewletState/SaveViewletState.ts'

const openSideBarViewletInLayout = async (state: PanelState, id: string, focus: boolean, args: unknown): Promise<PanelState> => {
  // The layout owns which side bar view is active; it calls back into this worker to switch views.
  const { viewType } = state
  if (viewType === PanelViewType.SecondarySideBar) {
    await RendererWorker.invoke('Layout.showSecondarySideBar')
    await RendererWorker.invoke('Layout.openSecondarySideBarViewlet', id)
  } else {
    await RendererWorker.invoke('Layout.openSideBarViewlet', id, focus, args)
  }
  return state
}

export const openViewlet = async (state: PanelState, id: string, focus = false, uri: unknown = ''): Promise<PanelState> => {
  const { viewType } = state
  if (PanelViewType.isSideBar(viewType)) {
    return openSideBarViewletInLayout(state, id, focus, uri)
  }
  const panelUri = typeof uri === 'string' ? uri : ''
  const { applicationId, childUid: currentChildUid, currentViewletId, uid, views } = state
  if (views.every((view) => view.id !== id)) {
    return state
  }
  await SaveViewletState.saveViewletState(currentChildUid, currentViewletId)
  const childDimensions = GetContentDimensions.getContentDimensions(state)
  const childUid = GetUid.getUid()
  const tabId = GetUid.getUid()
  const actionsUid = GetUid.getUid()
  const index = views.findIndex((view) => view.id === id)
  await createViewlet(id, childUid, tabId, actionsUid, childDimensions, panelUri, focus, applicationId)
  if (currentChildUid > 0) {
    PendingDisposals.add(uid, currentChildUid)
  }
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- wrapCommand commits this result; reading newer state here would mix in another view's childUid
    ...state,
    actionsUid,
    childUid,
    currentViewletId: id,
    initial: false,
    selectedIndex: index,
  }
}
