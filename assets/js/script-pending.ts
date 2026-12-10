/* Why the page is marked while it waits for the theme script: see head/js.html and main.css.
   Loaded as a file, not written inline, so that a Content-Security-Policy allowing only the
   site's own scripts lets it run. */
const SCRIPT_PENDING_CLASS = 'theme-script-pending';

document.documentElement.classList.add(SCRIPT_PENDING_CLASS);
addEventListener('DOMContentLoaded', () => {
  document.documentElement.classList.remove(SCRIPT_PENDING_CLASS);
});
