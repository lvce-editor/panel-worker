import { RendererWorker } from '@lvce-editor/rpc-registry'

export const getSideBarViewTitle = async (childUid: number, applicationId?: string): Promise<string> => {
  const title =
    applicationId === undefined
      ? await RendererWorker.invoke('Layout.getSideBarViewTitle', childUid)
      : await RendererWorker.invoke('Application.execute', applicationId, 'Layout.getSideBarViewTitle', childUid)
  return typeof title === 'string' ? title : ''
}
