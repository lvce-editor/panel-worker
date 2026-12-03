import type { PanelState } from '../PanelState/PanelState.ts'
import type { RenderResult } from '../RenderResult/RenderResult.ts'
import * as GetRenderer from '../GetRenderer/GetRenderer.ts'

export const applyRender = (oldState: PanelState, newState: PanelState, diffResult: readonly number[]): readonly RenderResult[] => {
  const commands: RenderResult[] = []
  for (const item of diffResult) {
    const fn = GetRenderer.getRenderer(item)
    const result = fn(oldState, newState)
    if (result.length > 0) {
      commands.push(result)
    }
  }
  return commands
}
