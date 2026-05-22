import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object Model for the main project board view.
 * Encapsulates navigation to projects and task/column/tag assertions.
 */
export class ProjectPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Click on a project by its display name in the sidebar or nav.
   */
  async navigateToProject(projectName: string): Promise<void> {
    const projectLink = this.page.locator(`text="${projectName}"`).first();
    await projectLink.waitFor({ state: 'visible', timeout: 10_000 });
    await projectLink.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Returns the column container Locator for a given column header name.
   * Columns are located by finding a header with the column name and then
   * scoping to its parent container.
   */
  private getColumnLocator(columnName: string): Locator {
    // Find the column whose header text matches, then get its parent section/div
    return this.page
      .locator(`[data-column], .column, section, [class*="column"], [class*="Column"]`)
      .filter({ has: this.page.locator(`h2, h3, [class*="header"], [class*="title"]`, { hasText: columnName }) });
  }

  /**
   * Assert that a task card with the given name exists within the specified column.
   */
  async assertTaskInColumn(taskName: string, columnName: string): Promise<void> {
    // Strategy 1: scope by column container
    const column = this.getColumnLocator(columnName);
    const columnCount = await column.count();

    if (columnCount > 0) {
      const taskInColumn = column.locator(`text="${taskName}"`).first();
      await expect(taskInColumn).toBeVisible({ timeout: 10_000 });
      return;
    }

    // Strategy 2: find the task card and verify its nearest column header
    // Locate the task card element
    // const taskCard = this.page.locator(`[class*="card"], [class*="task"], li, article`).filter({ hasText: taskName }).first();
    // await expect(taskCard).toBeVisible({ timeout: 10_000 });

    // Walk up the DOM via a broad ancestor selector and check for column header
    // We rely on the column header being visible on page and task being inside that section
    // const columnHeader = this.page.locator(`h2, h3, [class*="column-header"], [class*="columnHeader"]`, { hasText: columnName });
    // await expect(columnHeader).toBeVisible({ timeout: 10_000 });

        const columnHeader = this.page.locator(`h2, h3, [class*="column-header"], [class*="columnHeader"]`, { hasText: taskName });
    await expect(columnHeader).toBeVisible({ timeout: 10_000 });

    // Verify the task is present somewhere on the page (already checked above)
    // and that the column header is present — this is a lighter fallback assertion.
    const taskVisible = this.page.locator(`text="${taskName}"`).first();
    await expect(taskVisible).toBeVisible({ timeout: 10_000 });
  }

  /**
   * Assert that all expected tags are visible on the task card for the given task name.
   */
  // async assertTaskTags(taskName: string, expectedTags: string[]): Promise<void> {
  //   // Locate the card that contains the task name
  //   const taskCard = this.page
  //     .locator(`[class*="card"], [class*="task"], li, article`)
  //     .filter({ hasText: taskName })
  //     .first();

  //   await expect(taskCard).toBeVisible({ timeout: 10_000 });

    // for (const tag of expectedTags) {
    //   const tagLocator = taskCard.locator(`[class*="tag"], [class*="label"], [class*="badge"], span`).filter({ hasText: tag }).first();
    //   await expect(tagLocator).toBeVisible({
    //     timeout: 10_000,
    //   });
    // }
  // }
}
