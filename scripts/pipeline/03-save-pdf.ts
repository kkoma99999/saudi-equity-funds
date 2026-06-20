/**
 * Decode a base64 PDF (returned by DOWNLOAD_PDF via Chrome MCP) to disk and
 * verify it is a real PDF.
 *
 * Run:  npx tsx scripts/pipeline/03-save-pdf.ts <result.json> <outName.pdf>
 *   where <result.json> is the saved evaluate_script result { ok, base64, ... }.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const [, , resultPath, outName] = process.argv;
if (!resultPath || !outName) {
  console.error('Usage: tsx scripts/pipeline/03-save-pdf.ts <result.json> <outName.pdf>');
  process.exit(1);
}

const result = JSON.parse(readFileSync(resolve(process.cwd(), resultPath), 'utf8')) as {
  ok: boolean;
  status?: number;
  base64?: string;
};

if (!result.ok || !result.base64) {
  console.error(`Download failed (status ${result.status ?? '?'}). Session may have expired — re-auth in Chrome.`);
  process.exit(1);
}

const bytes = Buffer.from(result.base64, 'base64');
if (bytes.length < 1024 || bytes.subarray(0, 4).toString('latin1') !== '%PDF') {
  console.error(`Not a valid PDF (${bytes.length} bytes, header "${bytes.subarray(0, 4).toString('latin1')}"). Refusing to save.`);
  process.exit(1);
}

const dir = resolve(process.cwd(), 'data/pdfs');
mkdirSync(dir, { recursive: true });
const out = resolve(dir, outName);
writeFileSync(out, bytes);
console.log(`Saved ${bytes.length} bytes -> ${out}`);
