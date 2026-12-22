import type { PanelState } from '../PanelState/PanelState.ts'
import type { RenderResult } from '../RenderResult/RenderResult.ts'

// The replaced child viewlet disposes its actions root. Disposing the old actions uid here
// as well would dispose the same root twice.
export const renderActionsUid = (_oldState: PanelState, _newState: PanelState): RenderResult => {
  return []
}
