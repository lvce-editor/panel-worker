import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { mergeClassNames, text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { PanelState } from '../PanelState/PanelState.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import { getActionsDom } from '../GetActionsDom/GetActionsDom.ts'

const titleAreaNode: VirtualDomNode = {
  childCount: 2,
  className: ClassNames.SideBarTitleArea,
  type: VirtualDomElements.Div,
}

const titleNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.SideBarTitleAreaTitle,
  type: VirtualDomElements.H2,
}

const secondarySideBarNode: VirtualDomNode = {
  childCount: 1,
  className: mergeClassNames(ClassNames.SideBar, ClassNames.SecondarySideBar),
  type: VirtualDomElements.Div,
}

const getTitleAreaDom = (state: PanelState): readonly VirtualDomNode[] => {
  const { currentViewletId, headerHeight, title } = state
  if (headerHeight === 0) {
    return []
  }
  return [titleAreaNode, titleNode, text(title || currentViewletId), ...getActionsDom(state)]
}

export const getSideBarDom = (state: PanelState): readonly VirtualDomNode[] => {
  const { childUid, headerHeight } = state
  return [
    {
      childCount: headerHeight === 0 ? 1 : 2,
      className: ClassNames.SideBar,
      type: VirtualDomElements.Div,
    },
    ...getTitleAreaDom(state),
    {
      type: VirtualDomElements.Reference,
      uid: childUid,
    },
  ]
}

export const getSecondarySideBarDom = (state: PanelState): readonly VirtualDomNode[] => {
  const { childUid } = state
  return [
    secondarySideBarNode,
    {
      type: VirtualDomElements.Reference,
      uid: childUid,
    },
  ]
}
