// Pre-build the Saudi Funds component library into a single compiled ESM
// bundle the design-sync converter can consume as `--entry`.
//
// Why a pre-build: this repo is an APPLICATION, not a packaged component
// library, and its components use CSS Modules (`import s from './x.module.css'`).
// The converter bundles `--entry` with esbuild's DEFAULT `css` loader, which
// expects CSS-module class names to be ALREADY baked into the JS — so we must
// hand it a compiled dist, not raw `src/*.tsx` (those would render unstyled).
//
// Output (gitignored, regenerated each run — `cfg.buildCmd` runs this):
//   .design-sync/.cache/ds-build/ds.js   ESM (ASCII-escaped), CSS-module
//                                        classes baked, react/react-dom
//                                        externalized, every component +
//                                        DesignSystemProvider.
//   .design-sync/.cache/ds-build/ds.css  tokens + global utilities + all
//                                        component module CSS (hashed). Wired
//                                        in as `cfg.cssEntry`.
//   .../global.stripped.css              global.css minus the @fontsource and
//                                        ./tokens.css @imports (tokens are
//                                        imported first; fonts ship via
//                                        cfg.extraFonts).
//
// The component list is read from .design-sync/config.json (single source of
// truth — keep componentSrcMap in sync and the entry follows automatically).

import { build } from 'esbuild';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)); // .design-sync/ds-src
const repoRoot = resolve(here, '..', '..');
const slash = (p) => p.split('\\').join('/');

const cfg = JSON.parse(readFileSync(join(repoRoot, '.design-sync', 'config.json'), 'utf8'));
const outDir = join(repoRoot, '.design-sync', '.cache', 'ds-build');
mkdirSync(outDir, { recursive: true });

// 1. Stripped global stylesheet: drop the @fontsource imports (fonts are
//    shipped separately via cfg.extraFonts) and the ./tokens.css import
//    (tokens are imported explicitly first, below).
const globalCss = readFileSync(join(repoRoot, 'src', 'styles', 'global.css'), 'utf8');
const strippedGlobal = globalCss
  .split('\n')
  .filter(
    (l) =>
      !/^\s*@import\s+['"]@fontsource/.test(l) &&
      !/^\s*@import\s+['"]\.\/tokens\.css['"]/.test(l),
  )
  .join('\n');
writeFileSync(join(outDir, 'global.stripped.css'), strippedGlobal);

// 2. Generate the barrel entry.
const tokens = slash(join(repoRoot, 'src', 'styles', 'tokens.css'));
const i18nPath = slash(join(repoRoot, 'src', 'i18n', 'index.ts'));
const providerPath = slash(join(repoRoot, '.design-sync', 'ds-src', 'provider.tsx'));
const exportLines = Object.entries(cfg.componentSrcMap)
  .filter(([, v]) => v)
  .map(([name, rel]) => `export { ${name} } from '${slash(resolve(repoRoot, rel))}';`)
  .join('\n');
const entry = [
  `import '${tokens}';`,
  `import './global.stripped.css';`,
  `import '${i18nPath}';`,
  exportLines,
  `export { DesignSystemProvider } from '${providerPath}';`,
  '',
].join('\n');
const entryPath = join(outDir, 'entry.tsx');
writeFileSync(entryPath, entry);

// 3. Resolve `@/...` (tsconfig path alias) to src/.
const aliasAt = {
  name: 'alias-at',
  setup(b) {
    b.onResolve({ filter: /^@\// }, (args) => {
      const base = resolve(repoRoot, 'src', args.path.slice(2));
      for (const ext of ['', '.ts', '.tsx', '.js', '.jsx', '/index.ts', '/index.tsx']) {
        const p = base + ext;
        if (existsSync(p) && statSync(p).isFile()) return { path: p };
      }
      return { path: base };
    });
  },
};

// 4. Compile. react family stays external so the converter's react-global
//    shim wires it to window.React (one React instance in the design tool).
await build({
  absWorkingDir: repoRoot,
  entryPoints: [entryPath],
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2020',
  jsx: 'automatic',
  outfile: join(outDir, 'ds.js'),
  external: [
    'react',
    'react-dom',
    'react-dom/client',
    'react/jsx-runtime',
    'react/jsx-dev-runtime',
  ],
  plugins: [aliasAt],
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'info',
  legalComments: 'none',
});

// 5. Make the bundle ASCII-safe. esbuild escapes non-ASCII inside STRINGS but
//    leaves it RAW inside regex literals — and src/data/brands.ts has a regex
//    written with literal combining-diacritic characters (U+0300..U+036F),
//    which becomes an invalid "range out of order" if the bundle is ever
//    decoded as non-UTF-8 (e.g. a <script> with no charset, which is exactly
//    what the converter's bundle-export smoke check does). Escaping every
//    non-ASCII UTF-16 code unit to \uXXXX is byte-equivalent at runtime, and
//    the converter (ascii charset) preserves it through its re-bundle.
const dsPath = join(outDir, 'ds.js');
const ascii = readFileSync(dsPath, 'utf8').replace(
  /[^\x00-\x7F]/g,
  (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'),
);
writeFileSync(dsPath, ascii);

console.log('[build-ds] wrote ' + slash(join(outDir, 'ds.js')) + ' + ds.css (ascii)');
