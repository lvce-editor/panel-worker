import { RendererWorker } from '@lvce-editor/rpc-registry'
import { applyViewletCommands } from '../ApplyViewletCommands/ApplyViewletCommands.ts'

export const disposeViewlet = async (uid: number): Promise<void> => {
  const commands = await RendererWorker.invoke('Viewlet.dispose', uid, true)
  await applyViewletCommands(commands)
}
