// BotArena — Sealed-Bid Duel Arena (make.fun entry, Node 22+, standard library only).
// Self-contained: no vendor/ import, so `node main.ts` runs in the grader even if only
// main.ts, game/ and screenshots/ were uploaded. Copies game/ and screenshots/ beside
// this file to /output (or MAKEFUN_OUTPUT_DIR) and writes dossier.json
// (makefun/dossier/v1, canonical JSON) as the kit's buildDossier does for this entry.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { createHash } from 'node:crypto';
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const TEXT_MAX = 163840;
const SOURCE_EXT = /\.(?:html|js|mjs|css|glsl|vert|frag|wgsl|json)$/i;
function fail(message: string): never {
  console.error(`main.ts: no dossier.json written: ${message}`);
  process.exit(1);
}
function walk(dir: string, rel = ''): { path: string; bytes: number; dir: boolean }[] {
  const entries: { path: string; bytes: number; dir: boolean }[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const path = rel === '' ? e.name : `${rel}/${e.name}`;
    const st = lstatSync(join(dir, e.name));
    if (st.isDirectory()) entries.push({ path, bytes: 0, dir: true }, ...walk(join(dir, e.name), path));
    else if (st.isFile()) entries.push({ path, bytes: st.size, dir: false });
    else fail(`game/${path} is a symbolic link or special file`);
  }
  return entries;
}
function classify(path: string): string {
  if (path.split('/').includes('vendor') || /\.min\.(?:js|mjs|css)$/i.test(path)) return 'vendored';
  return SOURCE_EXT.test(path) ? 'source' : 'asset';
}
function canonical(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value) as string;
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  const o = value as Record<string, unknown>;
  return `{${Object.keys(o).sort().map((k) => `${JSON.stringify(k)}:${canonical(o[k])}`).join(',')}}`;
}
const gameDir = join(here, 'game');
if (!existsSync(join(gameDir, 'index.html'))) fail('game/index.html is missing');
const tree = walk(gameDir);
const files = tree.filter((f) => !f.dir).map((f) => ({ ...f, cls: classify(f.path) }));
const totalBytes = files.reduce((n, f) => n + f.bytes, 0);
if (tree.length > 993) fail(`game/ has ${tree.length} files and directories (max 993)`);
if (totalBytes > 50331648) fail(`game/ files come to ${totalBytes} bytes (max 50331648)`);
const shotsDir = join(here, 'screenshots');
if (!existsSync(shotsDir)) fail('screenshots/ is missing');
const shotNames = readdirSync(shotsDir, { withFileTypes: true }).filter((e) => e.isFile() && !e.name.startsWith('.')).map((e) => e.name).sort();
if (shotNames.length === 0) fail('screenshots/ holds no image');
if (shotNames.length > 4) fail(`screenshots/ has ${shotNames.length} files (max 4)`);
const images = shotNames.map((name) => {
  const bytes = readFileSync(join(shotsDir, name));
  if (bytes.length > 262144) fail(`screenshots/${name} is ${bytes.length} bytes (max 262144)`);
  const isPng = bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (!isPng && !isJpeg) fail(`screenshots/${name} is neither a PNG nor a JPEG`);
  return { name, media_type: isPng ? 'image/png' : 'image/jpeg', sha256: createHash('sha256').update(bytes).digest('hex'), base64: bytes.toString('base64') };
});
const byClass = (cls: string) => files.filter((f) => f.cls === cls);
const sum = (list: { bytes: number }[]) => list.reduce((n, f) => n + f.bytes, 0);
const vendored = byClass('vendored');
const assetExt = new Map<string, { n: number; bytes: number }>();
for (const f of byClass('asset')) {
  const base = f.path.split('/').pop() ?? '';
  const ext = base.includes('.') ? `.${base.split('.').pop()?.toLowerCase()}` : '(none)';
  const at = assetExt.get(ext) ?? { n: 0, bytes: 0 };
  at.n++; at.bytes += f.bytes; assetExt.set(ext, at);
}
const lines = ['## Game', '', `Source files: ${byClass('source').length} (${sum(byClass('source'))} bytes)`, `Vendored files: ${vendored.length} (${sum(vendored)} bytes)`];
if (vendored.length > 0) lines.push(`  ${vendored.slice(0, 24).map((f) => `game/${f.path} (${f.bytes} bytes)`).join(', ')}${vendored.length > 24 ? `, and ${vendored.length - 24} more` : ''}`);
const extText = [...assetExt].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([ext, at]) => `${ext} ${at.n} (${at.bytes} bytes)`).join(', ');
lines.push(`Assets: ${extText === '' ? 'none' : extText}`, `Totals: ${tree.length} files and directories (${totalBytes} bytes)`);
let text = [...lines, '', '## Sources', '', ''].join('\n');
const sources = byClass('source').map((f) => f.path).sort((a, b) => (a === 'index.html' ? -1 : b === 'index.html' ? 1 : a < b ? -1 : 1));
for (const path of sources) {
  const bytes = readFileSync(join(gameDir, path));
  const body = bytes.toString('utf8');
  const lineCount = bytes.length === 0 ? 0 : [...bytes].filter((b) => b === 0x0a).length + (bytes[bytes.length - 1] === 0x0a ? 0 : 1);
  const ext = /\.([A-Za-z0-9]+)$/.exec(path)?.[1]?.toLowerCase() ?? '';
  const lang = ext === 'mjs' || ext === 'js' ? 'js' : ext === 'glsl' || ext === 'vert' || ext === 'frag' ? 'glsl' : ['wgsl', 'html', 'css', 'json'].includes(ext) ? ext : 'text';
  let longest = 0;
  for (const run of body.match(/`+/g) ?? []) longest = Math.max(longest, run.length);
  const fence = '`'.repeat(Math.max(3, longest + 1));
  const section = `### game/${path} (${lineCount} ${lineCount === 1 ? 'line' : 'lines'}, ${bytes.length} bytes)\n\n${fence}${lang}\n${body}${body.endsWith('\n') ? '' : '\n'}${fence}\n\n`;
  if (Buffer.byteLength(text + section, 'utf8') > TEXT_MAX) fail('source text exceeds dossier text cap');
  text += section;
}
text = text.replace(/\n+$/, '\n');
mkdirSync(out, { recursive: true });
cpSync(gameDir, join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });
writeFileSync(join(out, 'dossier.json'), canonical({ schema: 'makefun/dossier/v1', cover: 0, text, images }));
console.log('BotArena dossier written to', join(out, 'dossier.json'));
