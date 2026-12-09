import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { PanelState } from '../PanelState/PanelState.ts'

// Hosts without a renderer application context may still omit the id at runtime.
const invokeFocus = async (applicationId: string | undefined, command: string): Promise<void> => {
  if (applicationId === undefined) {
    await RendererWorker.invoke(command)
  } else {
    await RendererWorker.invoke('Application.execute', applicationId, command)
  }
}

export const focus = async (state: PanelState): Promise<PanelState> => {
  const { applicationId, childUid, currentViewletId } = state
  if (!currentViewletId || childUid <= 0) {
    return state
  }
  const command = `${currentViewletId}.focus`
  await invokeFocus(applicationId, command)
  return state
}
