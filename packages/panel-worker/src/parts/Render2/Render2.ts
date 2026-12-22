import { RendererProcess } from '@lvce-editor/rpc-registry'
import type { RenderResult } from '../RenderResult/RenderResult.ts'
import * as ApplyRender from '../ApplyRender/ApplyRender.ts'
import * as Diff2 from '../Diff2/Diff2.ts'
import { hideViewlet } from '../HideViewlet/HideViewlet.ts'
import * as PanelStates from '../PanelStates/PanelStates.ts'
import * as PendingDisposals from '../PendingDisposals/PendingDisposals.ts'

export const render2 = async (uid: number, diffResult: readonly number[]): Promise<readonly RenderResult[]> => {
  const pendingDiffs = [...new Set([...diffResult, ...Diff2.diff2(uid)])]
  const { newState, oldState } = PanelStates.get(uid)
  PanelStates.set(uid, newState, newState)
  const commands = [...ApplyRender.applyRender(oldState, newState, pendingDiffs)]
  // Keep referenced DOM nodes until the parent patches have replaced them.
  for (const childUid of PendingDisposals.take(uid)) {
    commands.push(...(await hideViewlet(childUid)))
  }
  if (!RendererProcess.isConnected()) return commands
  return renderDirect(uid, commands)
}

const renderDirect = async (uid: number, commands: readonly RenderResult[]): Promise<readonly RenderResult[]> => {
  const transactionId = await RendererProcess.invoke('Viewlet.queueCommands', uid, commands)
  return [['Viewlet.commitPending', uid, transactionId]]
}
