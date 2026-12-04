// LETTERLOOT hand-in program.
//
// What the grader runs: it copies the static game and its screenshots into
// the output folder, then writes the one dossier.json that describes the
// entry. The dossier itself is produced by the kit's own builder so its
// bytes always match what the server recomputes.

import { copyFileSync, cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

// The grade caps for this competition, exactly as the kit states them.
const CAPS: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: GAME_PATH_MAX_BYTES,
};

// Where the grader wants the finished entry to land.
function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
}

// Copy one folder of plain files into the output, skipping nothing and
// following no links — the game folder is plain files by design.
function copyPlainFolder(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true, dereference: false });
}

// The kit builder reads game/ and screenshots/ out of a directory itself
// and hands back the dossier as canonical JSON bytes, so a refusal report
// only needs the error's own words: which cap refused, and why.
function refusalReport(error: DossierError): Record<string, unknown> {
  return {
    refused: true,
    limit: error.limit,
    message: error.message,
    dossier_max_bytes: DOSSIER_MAX_BYTES,
    dossier_max_images: DOSSIER_MAX_IMAGES,
  };
}

// Assemble the entry: game files, screenshots, and the dossier that
// describes them, all inside the output folder.
function main(): void {
  const here = fileURLToPath(new URL('.', import.meta.url));
  const out = outputDir();
  mkdirSync(out, { recursive: true });

  copyPlainFolder(join(here, 'game'), join(out, 'game'));
  copyPlainFolder(join(here, 'screenshots'), join(out, 'screenshots'));
  copyFileSync(join(here, 'LICENSE'), join(out, 'LICENSE'));

  try {
    const dossierBytes = buildDossier(out, CAPS);
    writeFileSync(join(out, 'dossier.json'), dossierBytes);
    console.log(`LETTERLOOT entry written to ${out}`);
  } catch (error) {
    if (error instanceof DossierError) {
      writeFileSync(join(out, 'dossier.json'), JSON.stringify(refusalReport(error)));
      console.log(`LETTERLOOT entry refused: ${error.message}`);
      return;
    }
    throw error;
  }
}

main();
