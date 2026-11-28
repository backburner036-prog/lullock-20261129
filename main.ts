// main.ts — serahkan entri Lullock.
//
// Menyalin game/ dan screenshots/ dari repo ini ke direktori output
// (/output, atau MAKEFUN_OUTPUT_DIR bila diset), lalu menulis
// /output/dossier.json dengan buildDossier dari vendor/makefun-game.ts.
// Node 22, standard library saja; tidak ada network, tidak ada install.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// Batas gate bounty ini (best-game-01 / gate.json), seperti tertulis di RULES.txt.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

function handInEntry(): void {
  mkdirSync(outputDir, { recursive: true });
  for (const folder of ['game', 'screenshots']) {
    cpSync(join(repoRoot, folder), join(outputDir, folder), { recursive: true });
  }
  const dossier = buildDossier(outputDir, DOSSIER_CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Lullock handed in: ${outputDir} (dossier.json ${dossier.length} bytes)`);
}

handInEntry();
