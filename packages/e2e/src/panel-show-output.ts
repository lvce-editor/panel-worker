import type { Test } from '@lvce-editor/test-with-playwright'
import type { TestContext } from './_TestContext.ts'

export const name = 'panel-show-output'

// The panel layout and keyboard commands require the full editor integration fixture.
export const skip = 1

export const test: Test = async ({ expect, Locator, Panel }: TestContext) => {
  // Arrange
  const panel = Locator('.Panel')
  const outputTab = Locator('.PanelTab[name="Output"]')

  // Act
  await Panel.open('Output')

  // Assert
  await expect(panel).toBeVisible()
  await expect(outputTab).toHaveAttribute('aria-selected', 'true')
}
