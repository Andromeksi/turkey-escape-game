// Gobble Dash — the hand-in program (Node 22, standard library only).
//
// The game is the plain static files in game/ beside this file: index.html
// and its ES modules, no library and no network request. This program hands
// the game in: it copies game/ and screenshots/ from beside this file into
// the output directory and writes dossier.json there, the summary the judge
// reads, using the vendored make.fun library. The library file
// vendor/makefun-game.ts is the kit's copy, left exactly as shipped.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The scorer's own caps: only text_max_bytes shapes the bytes; the others
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files in game/ or 48 MiB of game files in
// all, or a path under game/ over 1000 bytes).
const DOSSIER_OPTIONS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(repoRoot, outDir) {
  const gameDir = join(repoRoot, 'game');
  if (!existsSync(gameDir)) {
    throw new Error('game/ is missing beside main.ts — nothing to hand in');
  }

  mkdirSync(outDir, { recursive: true });

  // A stale output from an earlier run must not leak into this one.
  for (const name of ['game', 'screenshots', 'dossier.json']) {
    const target = join(outDir, name);
    if (existsSync(target)) rmSync(target, { recursive: true, force: true });
  }

  cpSync(gameDir, join(outDir, 'game'), { recursive: true });

  const shots = join(repoRoot, 'screenshots');
  if (existsSync(shots)) {
    cpSync(shots, join(outDir, 'screenshots'), { recursive: true });
  }

  const dossier = buildDossier(outDir, DOSSIER_OPTIONS);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
}

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
handIn(repoRoot, outDir);
