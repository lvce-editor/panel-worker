import type { Test } from '@lvce-editor/test-with-playwright'
import type { TestContext } from './_TestContext.ts'

export const name = 'panel-switch-tabs'

// The panel layout and keyboard commands require the full editor integration fixture.
export const skip = 1

export const test: Test = async ({ expect, Locator, Panel }: TestContext) => {
  // Arrange
  await Panel.openProblems()
  const problemsTab = Locator('.PanelTab[name="Problems"]')
  const outputTab = Locator('.PanelTab[name="Output"]')
  await expect(problemsTab).toHaveAttribute('aria-selected', 'true')

  // Act
  await Panel.select('Output')

  // Assert
  await expect(outputTab).toHaveAttribute('aria-selected', 'true')
  await expect(problemsTab).toHaveAttribute('aria-selected', 'false')
}
