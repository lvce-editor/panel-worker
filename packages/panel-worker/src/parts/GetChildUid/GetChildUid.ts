import type { PanelState } from '../PanelState/PanelState.ts'

export const getChildUid = (state: PanelState): number => {
  const { childUid } = state
  return childUid
}
