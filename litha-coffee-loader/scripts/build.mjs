// Build : ESM (avec splitting), CJS et IIFE (CDN), puis copie de l'IIFE dans docs/.
import { build } from 'esbuild';
import { rmSync, mkdirSync, copyFileSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const banner = `/*! ${pkg.name} v${pkg.version} | MIT */`;
const external = ['react', 'vue'];
const common = {
  bundle: true,
  minify: true,
  target: 'es2019',
  charset: 'utf8',
  legalComments: 'none',
  // Les propriétés internes (préfixe _) sont raccourcies : l'API publique n'en utilise aucune.
  mangleProps: /^_[a-z]/i,
  banner: { js: banner },
};
const entries = { index: 'src/index.js', react: 'src/react.js', vue: 'src/vue.js' };

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });

await build({
  ...common,
  entryPoints: entries,
  outdir: 'dist',
  format: 'esm',
  splitting: true,
  chunkNames: 'chunks/[name]-[hash]',
  external,
});

await build({
  ...common,
  entryPoints: entries,
  outdir: 'dist',
  format: 'cjs',
  outExtension: { '.js': '.cjs' },
  external,
});

await build({
  ...common,
  entryPoints: ['src/index.js'],
  outfile: 'dist/litha-coffee-loader.iife.js',
  format: 'iife',
  globalName: 'LithaCoffeeLoader',
});

copyFileSync('dist/litha-coffee-loader.iife.js', 'docs/litha-coffee-loader.iife.js');

// Tailles
const files = [];
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else files.push(p);
  }
};
walk('dist');
const kb = (n) => (n / 1024).toFixed(2).padStart(6) + ' Ko';
console.log('\n  Fichier' + ' '.repeat(38) + 'brut     gzip');
for (const f of files.sort()) {
  const buf = readFileSync(f);
  console.log(`  ${f.padEnd(44)} ${kb(buf.length)}  ${kb(gzipSync(buf, { level: 9 }).length)}`);
}
console.log('\n  IIFE copiée dans docs/litha-coffee-loader.iife.js\n');