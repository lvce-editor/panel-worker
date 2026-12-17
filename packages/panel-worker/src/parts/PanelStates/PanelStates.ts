import * as ViewletRegistry from '@lvce-editor/viewlet-registry'
import type { PanelState } from '../PanelState/PanelState.ts'

export const { clear, get, getCommandIds, registerCommands, set, wrapCommand, wrapGetter } = ViewletRegistry.create<PanelState>()
