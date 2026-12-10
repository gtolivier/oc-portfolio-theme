import { type Locator, type Page } from '@playwright/test';

/* The visible text of the header logo, hidden from screen readers. */
export function headerLogoText(page: Page): Locator {
  return page.locator('header').getByRole('link', { name: 'Exemple', exact: true }).locator('[aria-hidden="true"]');
}
