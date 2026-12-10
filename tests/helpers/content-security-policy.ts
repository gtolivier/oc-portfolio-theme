import { type Page } from '@playwright/test';

/* Serves the pages of the page's `origin` with the given Content-Security-Policy response
   header, as the production server will: each page is fetched from its real server, then
   handed to the browser with that header added. Only documents get it, a policy being read
   from the page's own response; the other resources (scripts, styles, fonts) go through
   untouched. A page route, it takes precedence over a context route, such as the one serving
   a built site, which then answers the fetch. */
export async function serveWithContentSecurityPolicy(page: Page, origin: string, policy: string): Promise<void> {
  await page.route(`${new URL(origin).origin}/**`, async (route) => {
    if (route.request().resourceType() !== 'document') {
      await route.fallback();
      return;
    }
    const response = await route.fetch();
    await route.fulfill({
      response,
      headers: { ...response.headers(), 'content-security-policy': policy },
    });
  });
}
