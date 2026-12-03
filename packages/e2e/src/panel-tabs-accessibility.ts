import type { Test } from '@lvce-editor/test-with-playwright'
import type { TestContext } from './_TestContext.ts'

export const name = 'panel-tabs-accessibility'

// The panel layout and keyboard commands require the full editor integration fixture.
export const skip = 1

export const test: Test = async ({ expect, Locator, Panel }: TestContext) => {
  // Arrange
  await Panel.openProblems()

  // Act
  const tabs = Locator('.PanelTab')

  // Assert
  await expect(tabs).toHaveCount(4)

  for (let i = 0; i < 4; i++) {
    const tab = tabs.nth(i)
    await expect(tab).toHaveAttribute('role', 'tab')
  }
}
