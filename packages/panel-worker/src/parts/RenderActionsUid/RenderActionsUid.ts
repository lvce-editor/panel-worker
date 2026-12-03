import type { PanelState } from '../PanelState/PanelState.ts'
import type { RenderResult } from '../RenderResult/RenderResult.ts'

export const renderActionsUid = (oldState: PanelState, newState: PanelState): RenderResult => {
  const oldActionsUid = oldState.actionsUid
  if (oldActionsUid <= 0 || oldActionsUid === newState.actionsUid) {
    return []
  }
  return ['Viewlet.dispose', oldActionsUid]
}
