import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { PanelState } from '../PanelState/PanelState.ts'

export const focus = async (state: PanelState): Promise<PanelState> => {
  const { applicationId, childUid, currentViewletId } = state
  if (!currentViewletId || childUid <= 0) {
    return state
  }
  const command = `${currentViewletId}.focus`
  if (applicationId === undefined) {
    await RendererWorker.invoke(command)
  } else {
    await RendererWorker.invoke('Application.execute', applicationId, command)
  }
  return state
}
