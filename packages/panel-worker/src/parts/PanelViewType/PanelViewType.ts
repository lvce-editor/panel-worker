export const Panel = 'panel'

export const SideBar = 'sideBar'

export const SecondarySideBar = 'secondarySideBar'

export type PanelViewType = typeof Panel | typeof SideBar | typeof SecondarySideBar

export const normalize = (viewType: unknown): PanelViewType => {
  if (viewType === SideBar || viewType === SecondarySideBar) {
    return viewType
  }
  return Panel
}

export const isSideBar = (viewType: string): boolean => {
  return viewType === SideBar || viewType === SecondarySideBar
}
