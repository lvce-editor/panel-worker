import { RendererWorker } from '@lvce-editor/rpc-registry'

const isMissingCommandError = (error: unknown): boolean => {
  return error instanceof Error && error.message.includes('Viewlet.applyCommands') && error.message.toLowerCase().includes('not found')
}

// Child viewlet commands can commit queued direct-render transactions. The renderer
// applies a view's transactions in order, so dropping one blocks every later update.
export const applyViewletCommands = async (commands: unknown): Promise<void> => {
  if (!Array.isArray(commands) || commands.length === 0) {
    return
  }
  try {
    await RendererWorker.invoke('Viewlet.applyCommands', commands)
  } catch (error) {
    // Older renderer workers cannot apply commands for other workers yet.
    if (!isMissingCommandError(error)) {
      throw error
    }
  }
}
