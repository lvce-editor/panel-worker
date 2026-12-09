import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { PanelState } from '../PanelState/PanelState.ts'
import type { SavedPanelState } from '../SavedPanelState/SavedPanelState.ts'
import { openSideBarViewlet } from '../OpenSideBarViewlet/OpenSideBarViewlet.ts'
import * as PanelViewType from '../PanelViewType/PanelViewType.ts'
import * as SideBarDefaults from '../SideBarDefaults/SideBarDefaults.ts'

const getActiveViewCommand = (viewType: string): string => {
  return viewType === PanelViewType.SecondarySideBar ? 'Layout.getActiveSecondarySideBarView' : 'Layout.getActiveSideBarView'
}

const getDefaultViewId = (viewType: string): string => {
  return viewType === PanelViewType.SecondarySideBar ? SideBarDefaults.secondarySideBarViewId : SideBarDefaults.sideBarViewId
}

const getActiveViewId = async (viewType: string, applicationId?: string): Promise<string> => {
  const command = getActiveViewCommand(viewType)
  const activeViewId =
    applicationId === undefined ? await RendererWorker.invoke(command) : await RendererWorker.invoke('Application.execute', applicationId, command)
  return typeof activeViewId === 'string' && activeViewId ? activeViewId : getDefaultViewId(viewType)
}

export const loadSideBarContent = async (
  state: PanelState,
  savedState: SavedPanelState | undefined,
  targetViewletId?: string,
  fileReferenceUri?: string,
): Promise<PanelState> => {
  const { applicationId, viewType } = state
  if (typeof fileReferenceUri === 'string' && viewType === PanelViewType.SideBar) {
    return openSideBarViewlet(state, SideBarDefaults.referencesViewId, { args: [fileReferenceUri], restore: false })
  }
  const restore = savedState?.restore !== false
  if (!restore) {
    return openSideBarViewlet(state, getDefaultViewId(viewType), { restore })
  }
  const viewId = targetViewletId || (await getActiveViewId(viewType, applicationId))
  return openSideBarViewlet(state, viewId, { restore })
}
