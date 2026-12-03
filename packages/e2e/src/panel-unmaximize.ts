import type { Test } from '@lvce-editor/test-with-playwright'
import type { TestContext } from './_TestContext.ts'

export const name = 'panel-unmaximize'

// The panel layout and keyboard commands require the full editor integration fixture.
export const skip = 1

export const test: Test = async ({ expect, Locator, Panel }: TestContext) => {
  // Arrange
  const panel = Locator('.Panel')
  await Panel.openProblems()
  await Panel.maximize()

  // Act
  await Panel.unmaximize()

  // Assert
  await expect(panel).toBeVisible()
}
