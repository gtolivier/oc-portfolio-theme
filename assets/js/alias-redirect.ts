/* Redirect page (layouts/alias.html): sends the visitor to the page the alias stands for,
   or, on the default language's home page, to the home page in the first of the browser's
   preferred languages the site has. Loaded as a file, not written inline, so that a
   Content-Security-Policy allowing only the site's own scripts lets it run. */
const script = document.currentScript as HTMLScriptElement | null;
const defaultTarget = script?.dataset.target ?? '';
const targets: Record<string, string> = JSON.parse(script?.dataset.targets || '{}');
const languages = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];

function primaryLanguage(tag: string): string {
  return tag.split('-')[0].toLowerCase();
}

function preferredTarget(): string {
  for (const language of languages) {
    const found = targets[primaryLanguage(language)];
    if (found) return found;
  }
  return defaultTarget;
}

const target = preferredTarget();
// Without a target, replacing the location would reload this page in a loop: the meta refresh redirects instead.
if (target) location.replace(target + location.search + location.hash);
