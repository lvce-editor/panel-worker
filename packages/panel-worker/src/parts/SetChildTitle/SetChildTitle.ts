import type { PanelState } from '../PanelState/PanelState.ts'
import * as ChildTitles from '../ChildTitles/ChildTitles.ts'

export const setChildTitle = (state: PanelState, childUid: number, title: unknown): PanelState => {
  const { childUid: currentChildUid, title: currentTitle } = state
  if (typeof title !== 'string') {
    return state
  }
  ChildTitles.set(childUid, title)
  if (childUid !== currentChildUid || title === currentTitle) {
    return state
  }
  return {
    ...state,
    title,
  }
}
