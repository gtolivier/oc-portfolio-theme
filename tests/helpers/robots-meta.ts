import { type Page } from '@playwright/test';

/* The content of every robots meta tag in the head of an HTML document, parsed in the browser without being run. */
export async function robotsMetaContents(page: Page, html: string): Promise<string[]> {
  return page.evaluate((source) => {
    const document = new DOMParser().parseFromString(source, 'text/html');
    return Array.from(
      document.querySelectorAll('head meta[name="robots" i]'),
      (meta) => meta.getAttribute('content') ?? '',
    );
  }, html);
}
