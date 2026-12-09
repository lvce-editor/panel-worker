import type { PanelState } from '../PanelState/PanelState.ts'

export const getCurrentExtensionId = (state: PanelState): string => {
  const { extensionId } = state
  return extensionId
}
