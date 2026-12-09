import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { PanelState } from '../PanelState/PanelState.ts'
import * as GetContentDimensions from '../GetContentDimensions/GetContentDimensions.ts'
import * as PanelViewType from '../PanelViewType/PanelViewType.ts'

export const resize = async (
  state: PanelState,
  dimensions: Readonly<Partial<Pick<PanelState, 'width' | 'height' | 'x' | 'y'>>>,
): Promise<PanelState> => {
  const { childUid, viewType } = state
  const newState = {
    ...state,
    ...dimensions,
  }
  if (PanelViewType.isSideBar(viewType)) {
    // Side bar views are positioned below their title area.
    if (childUid > 0) {
      await RendererWorker.resizeViewlet(childUid, GetContentDimensions.getContentDimensions(newState))
    }
    return newState
  }
  await RendererWorker.resizeViewlet(childUid, dimensions)
  return newState
}
