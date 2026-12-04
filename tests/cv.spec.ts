import { test, expect } from '@playwright/test';

/* The example site's CV: the section page content/cv/_index.fr.md, whose profile is the text of its
   front matter's params.profile. */
const FRENCH_PROFILE =
  'Horloger rhabilleur indépendant, formé dans le Jura. Depuis vingt ans, je restaure et entretiens pendules, régulateurs et montres de poche, à l’atelier comme chez leurs propriétaires.';

test('the French CV page, /fr/cv/, shows the profile its front matter declares', async ({ page }) => {
  const response = await page.goto('/fr/cv/');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('main').getByText(FRENCH_PROFILE, { exact: true })).toBeVisible();
});

test('the French CV page, /fr/cv/, is a document of its own, made to be printed: no site header, menu, footer, contact section or theme script', async ({
  page,
}) => {
  const response = await page.goto('/fr/cv/');
  expect(response?.status()).toBe(200);
  /* The CV itself is there: the page is not empty. */
  await expect(page.getByRole('main').getByText(FRENCH_PROFILE, { exact: true })).toBeVisible();
  await expect(page.getByRole('banner'), 'site header').toHaveCount(0);
  await expect(page.getByRole('navigation'), 'site menu').toHaveCount(0);
  await expect(page.getByRole('contentinfo'), 'site footer').toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Contact', exact: true }), 'contact section').toHaveCount(0);
  await expect(page.locator('script'), 'theme script').toHaveCount(0);
});
