import { buildDossier } from './vendor/makefun-game.ts';
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(outDir, { recursive: true });

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const dossier = buildDossier(root, caps);
writeFileSync(join(outDir, 'dossier.json'), dossier);

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.isFile()) out.push(full.slice(join(root, 'game').length + 1));
  }
  return out;
}

const gameDir = join(root, 'game');
const shotDir = join(root, 'screenshots');
const gameFiles = walk(gameDir);
const shots = readdirSync(shotDir).filter((name) => /\.(png|jpe?g)$/i.test(name)).sort();

const summary = {
  title: 'Lantern Court',
  cards: 36,
  rivals: 5,
  suits: 4,
  gameFiles: gameFiles.length,
  screenshots: shots,
  rules: [
    'Energy grows 3 to 8 each turn.',
    'Play creatures to your row; they attack next turn.',
    'Guard must be attacked first.',
    'Swift attacks immediately; Venom kills.',
    'Reduce rival HP to 0 to win.',
  ],
};
process.stdout.write(JSON.stringify(summary) + '\n');