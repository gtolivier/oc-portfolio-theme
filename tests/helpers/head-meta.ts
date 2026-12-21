import { type Page } from '@playwright/test';

/* The content of every meta tag with the given name in the head of an HTML document, parsed in the
   browser without being run. */
export async function namedMetaContents(page: Page, html: string, name: string): Promise<string[]> {
  return page.evaluate(
    ({ source, metaName }) => {
      const document = new DOMParser().parseFromString(source, 'text/html');
      return Array.from(document.head.querySelectorAll('meta[name]'))
        .filter((meta) => (meta.getAttribute('name') ?? '').toLowerCase() === metaName.toLowerCase())
        .map((meta) => meta.getAttribute('content') ?? '');
    },
    { source: html, metaName: name },
  );
}

/* The content of every meta tag with the given property (Open Graph's attribute, such as og:title) in
   the head of an HTML document, parsed in the browser without being run. */
export async function propertyMetaContents(page: Page, html: string, property: string): Promise<string[]> {
  return page.evaluate(
    ({ source, metaProperty }) => {
      const document = new DOMParser().parseFromString(source, 'text/html');
      return Array.from(document.head.querySelectorAll('meta[property]'))
        .filter((meta) => (meta.getAttribute('property') ?? '').toLowerCase() === metaProperty.toLowerCase())
        .map((meta) => meta.getAttribute('content') ?? '');
    },
    { source: html, metaProperty: property },
  );
}

/* The href of every link tag whose rel holds the given link type in the head of an HTML document,
   parsed in the browser without being run, as written in the document. */
export async function linkHrefs(page: Page, html: string, rel: string): Promise<string[]> {
  return page.evaluate(
    ({ source, linkType }) => {
      const document = new DOMParser().parseFromString(source, 'text/html');
      return Array.from(document.head.querySelectorAll('link[rel]'))
        .filter((link) => (link.getAttribute('rel') ?? '').toLowerCase().split(/\s+/).includes(linkType.toLowerCase()))
        .map((link) => link.getAttribute('href') ?? '');
    },
    { source: html, linkType: rel },
  );
}

/* A structured data node of an HTML document's JSON-LD, with the @context it is read in: its own, or
   that of the object around it at the top level of its script. */
export interface JsonLdNode {
  context: unknown;
  node: Record<string, unknown>;
}

/* Every node of the JSON-LD an HTML document carries, as a search engine reads it: the text of each
   script of type application/ld+json, wherever it sits in the document, parsed as JSON; a node is an
   object at the top level of a script, an object of an array at that level, or an object of the @graph
   of either. */
export async function jsonLdNodes(page: Page, html: string): Promise<JsonLdNode[]> {
  const sources = await page.evaluate((source) => {
    const document = new DOMParser().parseFromString(source, 'text/html');
    return Array.from(document.querySelectorAll('script[type]'))
      .filter((script) => (script.getAttribute('type') ?? '').trim().toLowerCase() === 'application/ld+json')
      .map((script) => script.textContent ?? '');
  }, html);
  const nodes: JsonLdNode[] = [];
  const isObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);
  for (const source of sources) {
    const parsed: unknown = JSON.parse(source);
    for (const item of Array.isArray(parsed) ? parsed : [parsed]) {
      if (!isObject(item)) continue;
      const context = item['@context'];
      nodes.push({ context, node: item });
      const graph = item['@graph'];
      for (const member of Array.isArray(graph) ? graph : []) {
        if (isObject(member)) nodes.push({ context: member['@context'] ?? context, node: member });
      }
    }
  }
  return nodes;
}

/* The hreflang and href of every alternate link tag that carries an hreflang in the head of an HTML
   document, parsed in the browser without being run, as written in the document. */
export async function hreflangLinks(page: Page, html: string): Promise<{ hreflang: string; href: string }[]> {
  return page.evaluate((source) => {
    const document = new DOMParser().parseFromString(source, 'text/html');
    return Array.from(document.head.querySelectorAll('link[rel][hreflang]'))
      .filter((link) => (link.getAttribute('rel') ?? '').toLowerCase().split(/\s+/).includes('alternate'))
      .map((link) => ({ hreflang: link.getAttribute('hreflang') ?? '', href: link.getAttribute('href') ?? '' }));
  }, html);
}
