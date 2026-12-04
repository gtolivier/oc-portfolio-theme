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
