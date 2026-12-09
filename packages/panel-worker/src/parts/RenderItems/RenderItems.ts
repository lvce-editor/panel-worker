import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import type { PanelState } from '../PanelState/PanelState.ts'
import { getPanelDom } from '../GetPanelDom/GetPanelDom.ts'
import { getSecondarySideBarDom, getSideBarDom } from '../GetSideBarDom/GetSideBarDom.ts'
import * as PanelViewType from '../PanelViewType/PanelViewType.ts'

export const renderItems = (oldState: PanelState, newState: PanelState): readonly VirtualDomNode[] => {
  const { initial } = newState
  if (initial) {
    return []
  }
  switch (newState.viewType) {
    case PanelViewType.SecondarySideBar:
      return getSecondarySideBarDom(newState)
    case PanelViewType.SideBar:
      return getSideBarDom(newState)
    default:
      return getPanelDom(newState)
  }
}
