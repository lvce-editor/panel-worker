import type { Test } from '@lvce-editor/test-with-playwright'
import type { TestContext } from './_TestContext.ts'

export const name = 'panel-maximize'

// The panel layout and keyboard commands require the full editor integration fixture.
export const skip = 1

export const test: Test = async ({ expect, Locator, Panel }: TestContext) => {
  // Arrange
  const panel = Locator('.Panel')
  const maximizeButton = Locator('[aria-label="Maximize"]')
  const unmaximizeButton = Locator('[aria-label="Unmaximize"]')
  await Panel.openProblems()
  await expect(panel).toBeVisible()

  // Act
  await Panel.maximize()

  // Assert
  await expect(panel).toBeVisible()
  await expect(unmaximizeButton).toBeVisible()
  await expect(maximizeButton).toBeHidden()
}
