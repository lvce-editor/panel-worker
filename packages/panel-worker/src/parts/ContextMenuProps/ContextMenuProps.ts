export interface ContextMenuProps {
  // Menu ids arrive over RPC, so other menu ids are possible at runtime.
  readonly menuId: number
}
