import { terminate } from '@lvce-editor/viewlet-registry'
import * as Panel from '../Create/Create.ts'
import { diff2 } from '../Diff2/Diff2.ts'
import { getChildUid } from '../GetChildUid/GetChildUid.ts'
import { getComponentState } from '../GetComponentState/GetComponentState.ts'
import { getCurrentExtensionId } from '../GetCurrentExtensionId/GetCurrentExtensionId.ts'
import { getCurrentViewletId } from '../GetCurrentViewletId/GetCurrentViewletId.ts'
import { getMenuEntries } from '../GetMenuEntries/GetMenuEntries.ts'
import { getMenuIds } from '../GetMenuIds/GetMenuIds.ts'
import { handleMessagePort } from '../HandleMessagePort/HandleMessagePort.ts'
import { handleProblemsSummaryChange } from '../HandleProblemsSummaryChange/HandleProblemsSummaryChange.ts'
import { handleTabContextMenu } from '../HandleTabContextMenu/HandleTabContextMenu.ts'
import * as LoadContent from '../LoadContent/LoadContent.ts'
import { getCommandIds, wrapCommand, wrapGetter } from '../PanelStates/PanelStates.ts'
import { render2 } from '../Render2/Render2.ts'
import { renderEventListeners } from '../RenderEventListeners/RenderEventListeners.ts'
import { resize } from '../Resize/Resize.ts'
import { saveState } from '../SaveState/SaveState.ts'
import { selectName } from '../SelectName/SelectName.ts'
import { setChildTitle } from '../SetChildTitle/SetChildTitle.ts'
import { setComponentState } from '../SetComponentState/SetComponentState.ts'
import { toggleViewVisibility } from '../ToggleViewVisibility/ToggleViewVisibility.ts'

const handleDirectMessagePort = (port: MessagePort, setAsRendererProcess = true): Promise<void> =>
  handleMessagePort(port, commandMap, setAsRendererProcess)

export const commandMap = {
  'Panel.create': Panel.create,
  'Panel.diff2': diff2,
  'Panel.focus': wrapCommand(LoadContent.focus),
  'Panel.getChildUid': wrapGetter(getChildUid),
  'Panel.getCommandIds': getCommandIds,
  'Panel.getComponentState': getComponentState,
  'Panel.getCurrentExtensionId': wrapGetter(getCurrentExtensionId),
  'Panel.getCurrentViewletId': wrapGetter(getCurrentViewletId),
  'Panel.getMenuEntries': wrapGetter(getMenuEntries),
  'Panel.getMenuEntries2': wrapGetter(getMenuEntries),
  'Panel.getMenuIds': getMenuIds,
  'Panel.handleBlur': wrapCommand(LoadContent.handleBlur),
  'Panel.handleClickClose': wrapCommand(LoadContent.handleClickClose),
  'Panel.handleClickCloseSecondarySideBar': wrapCommand(LoadContent.handleClickCloseSecondarySideBar),
  'Panel.handleClickMaximize': wrapCommand(LoadContent.handleClickMaximize),
  'Panel.handleClickUnmaximize': wrapCommand(LoadContent.handleClickUnmaximize),
  'Panel.handleFilterInput': wrapCommand(LoadContent.handleFilterInput),
  'Panel.handleMessagePort': handleDirectMessagePort,
  'Panel.handlePanelLayoutChanged': wrapCommand(LoadContent.handlePanelLayoutChanged),
  'Panel.handleProblemsSummaryChange': wrapCommand(handleProblemsSummaryChange),
  'Panel.handleSecondarySideBarViewletChange': wrapCommand(LoadContent.handleSecondarySideBarViewletChange),
  'Panel.handleSideBarViewletChange': wrapCommand(LoadContent.handleSideBarViewletChange),
  'Panel.handleTabContextMenu': wrapCommand(handleTabContextMenu),
  'Panel.loadContent': wrapCommand(LoadContent.loadContent),
  'Panel.openViewlet': wrapCommand(LoadContent.openViewlet),
  'Panel.render2': render2,
  'Panel.renderEventListeners': renderEventListeners,
  'Panel.resize': wrapCommand(resize),
  'Panel.saveState': wrapGetter(saveState),
  'Panel.selectIndex': wrapCommand(LoadContent.selectIndex),
  'Panel.selectIndexRaw': wrapCommand(LoadContent.selectRaw),
  'Panel.selectName': wrapCommand(selectName),
  'Panel.setBadgeCount': wrapCommand(LoadContent.setBadgeCount),
  'Panel.setChildTitle': wrapCommand(setChildTitle),
  'Panel.setComponentState': setComponentState,
  'Panel.terminate': terminate,
  'Panel.toggleView': wrapCommand(LoadContent.toggleView),
  'Panel.toggleViewVisibility': wrapCommand(toggleViewVisibility),
}
