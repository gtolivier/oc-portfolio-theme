// Copies the IBM Plex fonts (latin subset from the @fontsource packages,
// symbols from the official @ibm/plex-mono package) to static/fonts/, with
// their OFL licenses: the theme is imported as a Hugo module, without npm
// install, so the fonts are committed.
import { chmodSync, copyFileSync, mkdirSync } from 'node:fs';

// copyFileSync keeps the source's mode, and a package may ship an executable
// file: the committed copies stay regular files, whatever the source.
const regularFileMode = 0o644;
function copyAsRegularFile(source, destination) {
  copyFileSync(source, destination);
  chmodSync(destination, regularFileMode);
}

// Only the weights declared with @font-face in assets/css/main.css:
// add a weight here when a step needs it, and declare it there.
const families = {
  'ibm-plex-mono': [400, 600, 700],
  'ibm-plex-sans': [400, 600],
};
// The same rule for the IBM Plex Mono symbol files, named by weight.
const plexMonoPiWeights = ['Regular', 'SemiBold'];
const target = 'static/fonts';
mkdirSync(target, { recursive: true });

for (const [family, weights] of Object.entries(families)) {
  const source = `node_modules/@fontsource/${family}`;
  for (const weight of weights) {
    const file = `${family}-latin-${weight}-normal.woff2`;
    copyAsRegularFile(`${source}/files/${file}`, `${target}/${file}`);
  }
  copyAsRegularFile(`${source}/LICENSE`, `${target}/${family}-LICENSE.txt`);
}

// The "Pi" files of the official @ibm/plex-mono package hold the symbols (arrows…)
// that the latin subset above lacks.
const plexMonoSource = 'node_modules/@ibm/plex-mono';
for (const weight of plexMonoPiWeights) {
  const file = `IBMPlexMono-${weight}-Pi.woff2`;
  copyAsRegularFile(`${plexMonoSource}/fonts/split/woff2/${file}`, `${target}/${file}`);
}
copyAsRegularFile(`${plexMonoSource}/LICENSE.txt`, `${target}/ibm-plex-mono-pi-LICENSE.txt`);
