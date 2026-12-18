import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const botDir = process.env.MAKEFUN_BOT_DIR || fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outDir, { recursive: true });
const gameSrc = join(botDir, 'game');
const shotsSrc = join(botDir, 'screenshots');
if (!existsSync(gameSrc)) throw new Error(`game/ not found at ${gameSrc}`);
cpSync(gameSrc, join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(shotsSrc)) cpSync(shotsSrc, join(outDir, 'screenshots'), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function walk(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else if (entry.isFile()) files.push(full.slice(gameSrc.length + 1));
  }
  return files;
}

let dossierBytes: Uint8Array;
try {
  dossierBytes = buildDossier(outDir, caps);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exit(1);
}
writeFileSync(join(outDir, 'dossier.json'), dossierBytes);
try { chmodSync(join(outDir, 'dossier.json'), 0o644); } catch {}

const gameFiles = walk(gameSrc);
const shotNames = existsSync(shotsSrc)
  ? readdirSync(shotsSrc).filter((name) => /\.(png|jpe?g)$/i.test(name)).sort()
  : [];

const summary = {
  title: 'Lantern Court',
  cards: 48,
  rivals: 5,
  suits: 4,
  gameFiles: gameFiles.length,
  screenshots: shotNames,
  rules: [
    'Energy grows 3 to 8 each turn.',
    'Play creatures to your row; they attack next turn.',
    'Guard must be attacked first.',
    'Swift attacks immediately; Venom kills.',
    'Reduce rival HP to 0 to win.',
  ],
};
process.stdout.write(JSON.stringify(summary) + '\n');