// Emberlight — the entry program (Node 22, standard library only).
//
// The game is plain static files under game/ (game/index.html and its ES modules,
// no library and no network request). This program hands it in: it copies game/
// and screenshots/ from beside this file to /output and writes /output/dossier.json,
// the summary the judge reads, with the vendored make.fun library.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, INDEX_HTML_MAX_BYTES, GAME_PATH_MAX_BYTES } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps from the bounty: the dossier text, the screenshots, and the game tree all
// share /output's own limits, so the game is kept well inside them.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`wrote ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at the first refusal; list every problem we can see so
  // the fix is obvious before the next run. The grader keeps a run's output,
  // so a local run is where this is read.
  console.error(`main.ts: no dossier.json written: buildDossier refuses this entry:`);
  for (const line of findProblems(out)) console.error(`  ${line}`);
  console.error(`(buildDossier stopped at the first it met: ${err.message})`);
  process.exitCode = 1;
}

// Every refusal we can spot by walking the output tree ourselves: a missing or
// oversized index.html, too many files or bytes in game/, a bad screenshot name,
// size or file type. Returns one line per problem, or an empty list.
function findProblems(dir: string): string[] {
  const problems: string[] = [];
  const num = (v: number): string => v.toLocaleString('en-US');
  const gameDir = join(dir, 'game');
  if (!existsSync(gameDir)) {
    problems.push('dossier: game/ is missing (it holds the static game files)');
    return problems;
  }
  let entries = 0;
  let bytes = 0;
  const walk = (path: string, rel: string) => {
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      const childRel = rel ? `${rel}/${entry.name}` : entry.name;
      entries += 1;
      if (Buffer.byteLength(childRel) > GAME_PATH_MAX_BYTES) {
        problems.push(`dossier cap: game/${childRel} is a path of ${num(Buffer.byteLength(childRel))} bytes (max ${num(GAME_PATH_MAX_BYTES)})`);
      }
      const child = join(path, entry.name);
      if (entry.isDirectory()) walk(child, childRel);
      else if (entry.isFile()) bytes += lstatSync(child).size;
      else problems.push(`dossier: game/${childRel} is a symbolic link or special file (game/ holds plain files and directories only)`);
    }
  };
  walk(gameDir, '');
  if (entries > 993) problems.push(`dossier cap: game/ has ${num(entries)} files and directories (max 993)`);
  if (bytes > 50331648) problems.push(`dossier cap: game/'s files come to ${num(bytes)} bytes (max ${num(50331648)})`);
  const index = join(gameDir, 'index.html');
  if (!existsSync(index)) problems.push('dossier: game/index.html is missing (the page a browser opens, at game/\'s root)');
  else if (lstatSync(index).size > INDEX_HTML_MAX_BYTES) problems.push(`dossier cap: game/index.html is ${num(lstatSync(index).size)} bytes (max ${num(INDEX_HTML_MAX_BYTES)})`);

  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) {
    problems.push('dossier: screenshots/ is missing (it holds your PNG or JPEG screenshots, the first by name the cover)');
    return problems;
  }
  const shots = readdirSync(shotsDir, { withFileTypes: true })
    .filter((e) => e.isFile() && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort();
  if (shots.length === 0) problems.push('dossier: screenshots/ holds no image (the first by name is the cover)');
  if (shots.length > Math.min(4, DOSSIER_MAX_IMAGES)) problems.push(`dossier cap: screenshots/ has ${num(shots.length)} files (max 4): ${shots.join(', ')}`);
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const name of shots) {
    const path = join(shotsDir, name);
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      problems.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
    }
    const size = lstatSync(path).size;
    if (size > Math.min(262144, DOSSIER_MAX_BYTES)) problems.push(`dossier cap: screenshots/${name} is ${num(size)} bytes (max ${num(262144)})`);
    const head = readFileSync(path).subarray(0, 8);
    if (!head.equals(pngMagic) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
      problems.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images)`);
    }
  }
  return problems;
}
