import { RendererWorker } from '@lvce-editor/rpc-registry'

export interface SideBarViewInfo {
  readonly extensionId: string
  readonly showHeader: boolean
}

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null
}

const normalizeViewInfo = (value: unknown): SideBarViewInfo => {
  if (!isRecord(value)) {
    return { extensionId: '', showHeader: true }
  }
  return {
    extensionId: typeof value.extensionId === 'string' ? value.extensionId : '',
    showHeader: value.showHeader !== false,
  }
}

export const getSideBarViewInfo = async (moduleId: string, applicationId?: string): Promise<SideBarViewInfo> => {
  const result =
    applicationId === undefined
      ? await RendererWorker.invoke('Layout.getSideBarViewInfo', moduleId)
      : await RendererWorker.invoke('Application.execute', applicationId, 'Layout.getSideBarViewInfo', moduleId)
  return normalizeViewInfo(result)
}
