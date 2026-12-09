import { RendererWorker } from '@lvce-editor/rpc-registry'

// Child viewlet commands can commit queued direct-render transactions. The renderer
// applies a view's transactions in order, so dropping one blocks every later update.
export const applyViewletCommands = async (commands: unknown): Promise<void> => {
  if (Array.isArray(commands) && commands.length > 0) {
    await RendererWorker.invoke('Viewlet.applyCommands', commands)
  }
}
