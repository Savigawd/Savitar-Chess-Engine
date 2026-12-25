import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const readJson = path => JSON.parse(readFileSync(join(root, path), 'utf8'));
const manifest = readJson('extension/manifest.json');
const pkg = readJson('package.json');
const lock = readJson('package-lock.json');
if (manifest.manifest_version !== 3 || manifest.version !== pkg.version || lock.version !== pkg.version || lock.packages[''].version !== pkg.version)
  throw new Error('Version or manifest mismatch');
const paths = [
  'chess.js', 'panel.js', 'voice.js', 'voice-input.js', 'theme.js', 'panel.css', 'panel.html', 'practice.html',
  'coach.js', 'opening-book.js', 'orientation.js', 'review.js', 'summary.js', 'tactics.js',
  manifest.background.service_worker, manifest.side_panel.default_path,
  ...Object.values(manifest.icons), ...Object.values(manifest.action.default_icon),
  'engine/stockfish-19-single.js', 'engine/stockfish-19-single.wasm',
  'engine/stockfish-19-lite-single.js', 'engine/stockfish-19-lite-single.wasm'
];
for (const color of ['w','b']) for (const piece of ['p','n','b','r','q','k']) paths.push('pieces/'+color+piece+'.svg');
for (const volume of ['a','b','c','d','e']) paths.push('openings-data/'+volume+'.tsv');
paths.push('openings-data/index.json');
for (const file of new Set(paths)) {
  const path = join(root, 'extension', file);
  if (!existsSync(path) || !statSync(path).isFile() || statSync(path).size === 0) throw new Error('Missing or empty: '+file);
}
for (const [file,magic] of [['engine/stockfish-19-single.wasm','0061736d'],['engine/stockfish-19-lite-single.wasm','0061736d']]) {
  if (readFileSync(join(root,'extension',file)).subarray(0,4).toString('hex') !== magic) throw new Error('Invalid WebAssembly: '+file);
}
console.log('Verified Savitar '+pkg.version+': manifest, local assets, engine files, and version consistency.');
