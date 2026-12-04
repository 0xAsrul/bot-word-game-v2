// Seeded screenshot states for LETTERLOOT.
//
// The screenshot tool loads the game with ?shot=<name>&seed=1 and this
// module drives the REAL game state into the pictured moment — steals go
// through the same stealWord() the player uses, so every screenshot is a
// genuine position, never a mock-up.

import { createRound, stealWord } from './round-state.js';

// Pick letters into the tray exactly as if the player had clicked them:
// the tray holds pool indexes, and picked letters stay in the pool until
// the steal lands — the same rule the live game plays by.
function loadTray(game, letters) {
  game.tray = [];
  for (const letter of letters) {
    const at = game.round.pool.findIndex(
      (poolLetter, index) => poolLetter === letter && !game.tray.includes(index),
    );
    if (at === -1) break;
    game.tray.push(at);
  }
}

// The four pictured moments, keyed by the ?shot= value.
export const SCREENSHOT_PRESETS = {
  // Cover: the how-to-play screen itself (no setup needed).
  start: (game) => game.showScreen('howto'),

  // BUTTER is already stolen for +36; FLY sits in the tray, one click
  // from cracking the 45-point target.
  steal: (game) => {
    game.startRound(0);
    game.applySteal('BUTTER');
    loadTray(game, ['F', 'L', 'Y']);
    game.showScreen('play');
  },

  // A second vault mid-heist: TEACH banked +25, COOL in the tray, the
  // gold letter A still glowing in the pool.
  bigsteal: (game) => {
    game.startRound(2);
    game.applySteal('TEACH');
    loadTray(game, ['C', 'O', 'O', 'L']);
    game.showScreen('play');
  },

  // The finished heist: BUTTER + FLY crack BUTTERFLY exactly on target.
  cracked: (game) => {
    game.startRound(0);
    game.applySteal('BUTTER');
    game.applySteal('FLY');
    game.showScreen('end');
  },
};

// Apply the preset named in the URL, if any. Returns true when a preset
// took over the screen.
export function applyScreenshotPreset(game, search) {
  const params = new URLSearchParams(search);
  const name = params.get('shot');
  if (!name || !SCREENSHOT_PRESETS[name]) return false;
  SCREENSHOT_PRESETS[name](game);
  return true;
}
