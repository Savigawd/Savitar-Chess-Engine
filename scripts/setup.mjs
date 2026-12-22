import { copyFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
// Optional dependency directory lets existing installations restore locally.
const deps = process.argv[2] ? resolve(process.argv[2]) : join(root, 'node_modules');
const required = [
  ['chess.js', '1.4.0'],
  ['stockfish', '19.0.2'],
];
for (const [name, version] of required) {
  const meta = join(deps, name, 'package.json');
  if (!existsSync(meta)) throw new Error('Install dependencies first: npm ci');
  if (JSON.parse(readFileSync(meta, 'utf8')).version !== version)
    throw new Error('Unexpected version for ' + name + '; expected ' + version);
}
const ext = join(root, 'extension');
const engine = join(ext, 'engine');
const files = [
  'stockfish-19-single.js', 'stockfish-19-single.wasm',
  'stockfish-19-lite-single.js', 'stockfish-19-lite-single.wasm'
];
const pairs = [
  [join(deps, 'chess.js', 'dist', 'esm', 'chess.js'), join(ext, 'chess.js')],
  ...files.map(name => [join(deps, 'stockfish', 'bin', name), join(engine, name)])
];
for (const [src] of pairs) if (!existsSync(src)) throw new Error('Missing dependency file: ' + src);
mkdirSync(engine, { recursive: true });
for (const [src, dest] of pairs) copyFileSync(src, dest);
console.log('Savitar dependencies restored. Load the extension/ folder in Chrome.');
