import type { Test } from '@lvce-editor/test-with-playwright'
import type { TestContext } from './_TestContext.ts'

export const name = 'panel-secondary-side-bar-close'

// The close button is only styled by the lvce-editor CSS that ships with the lvce-editor integration change.
// Until that CSS is released and pinned here, the button is laid out after the hosted view and is not visible in this build.
// Enable this regression in the lvce-editor integration step.
export const skip = 1

export const test: Test = async ({ expect, Layout, Locator }: TestContext) => {
  // Arrange
  const secondarySideBar = Locator('.SecondarySideBar')
  await Layout.showSecondarySideBar()
  await expect(secondarySideBar).toBeVisible()

  // Assert
  const closeButton = Locator('.SecondarySideBar button[aria-label="Close Secondary Side Bar"]')
  await expect(closeButton).toBeVisible()
  await expect(closeButton).toHaveAttribute('title', 'Close Secondary Side Bar')

  // Act
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- exercises the secondary side bar close button's DOM click
  await closeButton.click()

  // Assert
  await expect(secondarySideBar).toBeHidden()
}
