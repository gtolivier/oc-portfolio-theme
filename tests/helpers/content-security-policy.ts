import { type Page } from '@playwright/test';

/* The production server's policy: no inline script, only the site's own script files run. */
export const ONLY_OWN_SCRIPTS_POLICY = "script-src 'self'";

/* Serves the pages of the page's `origin` with the given Content-Security-Policy response
   header, as the production server will: each page is fetched from its real server, then
   handed to the browser with that header added. Only documents get it, a policy being read
   from the page's own response; the other resources (scripts, styles, fonts) go through
   untouched. The fetch goes to the network, not through a context route: for a built site,
   which only a context route serves, use serveSite's contentSecurityPolicy option instead. */
export async function serveWithContentSecurityPolicy(page: Page, origin: string, policy: string): Promise<void> {
  await page.route(`${new URL(origin).origin}/**`, async (route) => {
    if (route.request().resourceType() !== 'document') {
      await route.fallback();
      return;
    }
    // Without this, the redirect is followed here and its target served at the original URL.
    const response = await route.fetch({ maxRedirects: 0 });
    await route.fulfill({
      response,
      headers: { ...response.headers(), 'content-security-policy': policy },
    });
  });
}
