import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'

export type RenderCommand = readonly [method: string, ...args: readonly unknown[]]

export type RenderResult = RenderCommand | readonly VirtualDomNode[]
