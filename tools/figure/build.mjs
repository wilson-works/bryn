/**
 * tools/figure/build.mjs: draws every picture from one source and writes them.
 *   node tools/figure/build.mjs                 art/*.svg, art.svg and mark.svg
 *   node tools/figure/build.mjs <dir> [a,b]     only those, into a folder you name ("door" builds art.svg and mark.svg)
 * Edit the drawing code (people.mjs, lookout.mjs, scenes.mjs, door.mjs), never the SVGs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCENES } from './scenes.mjs';
import { door, mark } from './door.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.join(here, '..', '..');
const out = process.argv[2] ? path.resolve(process.argv[2]) : path.join(repo, 'art');
const only = process.argv[3] ? process.argv[3].split(',') : null;
fs.mkdirSync(out, { recursive: true });
for (const [name, draw] of Object.entries(SCENES)) {
  if (only && !only.includes(name)) continue;
  const svg = draw();
  fs.writeFileSync(path.join(out, `${name}.svg`), svg);
  console.log(`${name}.svg ${svg.length} bytes`);
}
if (!only || only.includes('door')) {
  const dest = process.argv[2] ? out : repo;
  for (const [file, svg] of [['art.svg', door()], ['mark.svg', mark()]]) {
    fs.writeFileSync(path.join(dest, file), svg);
    console.log(`${file} ${svg.length} bytes`);
  }
}
