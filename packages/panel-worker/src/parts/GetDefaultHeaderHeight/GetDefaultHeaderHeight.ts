import * as PanelViewType from '../PanelViewType/PanelViewType.ts'

const defaultHeaderHeight = 35

export const getDefaultHeaderHeight = (viewType: string): number => {
  // The secondary side bar has no title area; its view fills the whole part.
  if (viewType === PanelViewType.SecondarySideBar) {
    return 0
  }
  return defaultHeaderHeight
}
