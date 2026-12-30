import { EventExpression } from '@lvce-editor/constants'
import * as DomEventListenersFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'

export interface RenderedEventListener {
  readonly name: string
  readonly params: readonly (string | number)[]
  readonly preventDefault?: boolean
}

export const renderEventListeners = (): readonly RenderedEventListener[] => {
  return [
    {
      name: DomEventListenersFunctions.HandleClickMaximize,
      params: ['handleClickMaximize'],
    },
    {
      name: DomEventListenersFunctions.HandleClickUnmaximize,
      params: ['handleClickUnmaximize'],
    },
    {
      name: DomEventListenersFunctions.HandleClickClose,
      params: ['handleClickClose'],
    },
    {
      name: DomEventListenersFunctions.HandleClickCloseSecondarySideBar,
      params: ['handleClickCloseSecondarySideBar'],
    },
    {
      name: DomEventListenersFunctions.HandleClickSelectTab,
      params: ['selectIndexRaw', 'event.target.dataset.index'],
    },
    {
      name: DomEventListenersFunctions.HandleClickTab,
      params: ['selectName', EventExpression.TargetName],
    },
    {
      name: DomEventListenersFunctions.HandleTabContextMenu,
      params: ['handleTabContextMenu', EventExpression.Button, EventExpression.ClientX, EventExpression.ClientY],
      preventDefault: true,
    },
  ]
}
