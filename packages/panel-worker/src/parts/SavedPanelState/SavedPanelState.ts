export interface SavedPanelState {
  readonly currentViewletId?: string
  readonly hiddenViews?: readonly string[]
  readonly restore?: boolean
}
