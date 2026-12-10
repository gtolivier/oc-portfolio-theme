/* Marks the page as waiting for the theme script (see head/js.html and main.css), then clears
   the mark once the document is parsed. Loaded as a file, not written inline, so that a
   Content-Security-Policy allowing only the site's own scripts lets it run. */
document.documentElement.classList.add('theme-script-pending');
addEventListener('DOMContentLoaded', () => {
  document.documentElement.classList.remove('theme-script-pending');
});
