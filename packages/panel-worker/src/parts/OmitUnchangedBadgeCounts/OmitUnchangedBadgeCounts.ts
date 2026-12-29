import type { PanelState } from '../PanelState/PanelState.ts'

// The registry merges the result of a command into the latest state, so an omitted field keeps the latest value.
export const omitUnchangedBadgeCounts = (oldState: PanelState, newState: PanelState): PanelState => {
  if (oldState === newState || oldState.badgeCounts !== newState.badgeCounts) {
    return newState
  }
  const { badgeCounts: _badgeCounts, ...changes } = newState
  return changes as PanelState
}
