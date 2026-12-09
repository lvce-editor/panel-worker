import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { PanelDimensions } from '../PanelDimensions/PanelDimensions.ts'

export const createSideBarViewlet = async (
  moduleId: string,
  childUid: number,
  actionsUid: number,
  bounds: PanelDimensions,
  focus: boolean,
  args: readonly unknown[],
  restore: boolean,
  parentUid: number,
  applicationId?: string,
): Promise<void> => {
  if (applicationId === undefined) {
    await RendererWorker.invoke('Layout.createSideBarViewlet', moduleId, childUid, actionsUid, bounds, focus, args, restore, parentUid)
  } else {
    await RendererWorker.invoke(
      'Application.execute',
      applicationId,
      'Layout.createSideBarViewlet',
      moduleId,
      childUid,
      actionsUid,
      bounds,
      focus,
      args,
      restore,
      parentUid,
    )
  }
}
