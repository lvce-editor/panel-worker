import * as ViewletRegistry from '@lvce-editor/viewlet-registry'
import type { PanelState } from '../PanelState/PanelState.ts'
import { omitUnchangedBadgeCounts } from '../OmitUnchangedBadgeCounts/OmitUnchangedBadgeCounts.ts'

const registry = ViewletRegistry.create<PanelState>()

export const { clear, get, getCommandIds, registerCommands, set, wrapGetter } = registry

// Badge counts are updated independently of the displayed view. Commands such as resize wait for the
// child view and then commit the state they started with, which must not undo a newer badge count.
export const wrapCommand: typeof registry.wrapCommand = (fn) => {
  return registry.wrapCommand(async (state, ...args) => {
    const newState = await fn(state, ...args)
    return omitUnchangedBadgeCounts(state, newState)
  })
}
