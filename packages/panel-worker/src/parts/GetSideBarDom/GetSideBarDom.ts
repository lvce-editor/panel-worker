import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { mergeClassNames, text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { PanelState } from '../PanelState/PanelState.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { getActionsDom } from '../GetActionsDom/GetActionsDom.ts'
import * as PanelStrings from '../PanelStrings/PanelStrings.ts'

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
  childCount: 2,
  className: mergeClassNames(ClassNames.SideBar, ClassNames.SecondarySideBar),
  type: VirtualDomElements.Div,
}

const secondarySideBarCloseButtonClassName = mergeClassNames(ClassNames.IconButton, ClassNames.SecondarySideBarCloseButton)

const secondarySideBarCloseIconClassName = mergeClassNames(ClassNames.MaskIcon, ClassNames.MaskIconClose)

const getSecondarySideBarCloseButtonNode = (): VirtualDomNode => ({
  ariaLabel: PanelStrings.closeSecondarySideBar(),
  childCount: 1,
  className: secondarySideBarCloseButtonClassName,
  onClick: DomEventListenerFunctions.HandleClickCloseSecondarySideBar,
  title: PanelStrings.closeSecondarySideBar(),
  type: VirtualDomElements.Button,
})

const secondarySideBarCloseIconNode: VirtualDomNode = {
  childCount: 0,
  className: secondarySideBarCloseIconClassName,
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

// The close button follows the hosted view so the view keeps its DOM position (a positional diff would replace it otherwise).
export const getSecondarySideBarDom = (state: PanelState): readonly VirtualDomNode[] => {
  const { childUid } = state
  return [
    secondarySideBarNode,
    {
      type: VirtualDomElements.Reference,
      uid: childUid,
    },
    getSecondarySideBarCloseButtonNode(),
    secondarySideBarCloseIconNode,
  ]
}
