import { RendererWorker } from '@lvce-editor/rpc-registry'

export const disposeViewlet = async (uid: number): Promise<void> => {
  const commands = await RendererWorker.invoke('Viewlet.dispose', uid, true)
  if (Array.isArray(commands) && commands.length > 0) {
    await RendererWorker.invoke('Viewlet.sendMultiple', commands)
  }
}
