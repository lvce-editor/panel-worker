import type { PanelState } from '../PanelState/PanelState.ts'
import type { RenderResult } from '../RenderResult/RenderResult.ts'

export interface Renderer {
  (oldState: PanelState, newState: PanelState): RenderResult
}
