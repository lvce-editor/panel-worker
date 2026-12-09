import type { PanelState } from '../PanelState/PanelState.ts'
import * as PanelStates from '../PanelStates/PanelStates.ts'

const isPanelStateObject = (value: unknown): value is PanelState => {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

const applyComponentState = (currentState: PanelState, state: unknown): PanelState => {
  if (!isPanelStateObject(state)) {
    throw new TypeError('Panel state must be an object')
  }
  const { uid } = state
  const { uid: currentUid } = currentState
  if (uid !== currentUid) {
    throw new Error(`Panel state uid must remain ${currentUid}`)
  }
  return state
}

export const setComponentState = PanelStates.wrapCommand(applyComponentState)
