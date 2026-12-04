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

test('the French CV page, /fr/cv/, opens with the author name as its main heading, followed by the professional title of the French home page hero', async ({
  page,
}) => {
  const response = await page.goto('/fr/cv/');
  expect(response?.status()).toBe(200);
  const main = page.getByRole('main');
  /* The name comes from params.author in exampleSite/hugo.toml, the title from the front matter of
     exampleSite/content/_index.fr.md, [params.hero] block, title key. DOM text, as written there. */
  const mainHeading = main.getByRole('heading', { level: 1 });
  await expect(mainHeading).toHaveCount(1);
  await expect(mainHeading).toHaveText(/^\s*Jean Exemple/);
  await expect(main.getByText('Horloger indépendant', { exact: true })).toBeVisible();
  /* Followed by: the title comes right after the name, before the rest of the CV. */
  await expect(main).toHaveText(/^\s*Jean Exemple\s*Horloger indépendant/);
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
