// LETTERLOOT — the word heist. Controller: screens, input, and wiring.
//
// One vault word per round. Build words from its letters and steal them:
// stolen letters leave the vault forever, so every word you take changes
// what is still possible. Reach the target score before the letters run
// out and the vault is cracked.

import { createRound, starRating, stealWord } from './round-state.js';
import { renderEndScreen, renderPlayScreen } from './render-game.js';
import { applyScreenshotPreset } from './screenshot-presets.js';

const els = {
  vaultWord: document.getElementById('vault-word'),
  scoreLine: document.getElementById('score-line'),
  progressFill: document.getElementById('progress-fill'),
  poolRow: document.getElementById('pool-row'),
  trayRow: document.getElementById('tray-row'),
  stolenList: document.getElementById('stolen-list'),
  feedback: document.getElementById('feedback'),
  endTitle: document.getElementById('end-title'),
  endScore: document.getElementById('end-score'),
  endStars: document.getElementById('end-stars'),
  endHaul: document.getElementById('end-haul'),
};

const screens = {
  howto: document.getElementById('screen-howto'),
  play: document.getElementById('screen-play'),
  end: document.getElementById('screen-end'),
};

const game = {
  round: createRound(0),
  tray: [], // pool indexes the player has picked, in pick order
  feedback: null,
  screen: 'howto',

  // Show one screen and draw it from current state.
  showScreen(name) {
    this.screen = name;
    for (const [key, element] of Object.entries(screens)) {
      element.hidden = key !== name;
    }
    if (name === 'play') this.draw();
    if (name === 'end') renderEndScreen(els, this.round, starRating(this.round));
  },

  // Start a fresh round on the given vault.
  startRound(vaultIndex) {
    this.round = createRound(vaultIndex);
    this.tray = [];
    this.feedback = null;
  },

  // Steal a whole word through the real rules, record the feedback, and
  // redraw. Used by the keyboard/buttons AND the screenshot presets.
  applySteal(word) {
    const result = stealWord(this.round, word);
    this.feedback = result.ok
      ? { ok: true, word: String(word).toUpperCase(), points: result.points }
      : { ok: false, reason: result.reason };
    if (result.ok) this.tray = [];
    if (this.screen === 'play') this.draw();
    return result;
  },

  // Redraw the play screen and re-wire the rack tiles for clicking.
  draw() {
    renderPlayScreen(els, this.round, this.tray, this.feedback);
    [...els.poolRow.children].forEach((tile, at) => {
      tile.addEventListener('click', () => this.toggleTile(at));
    });
  },

  // Clicking a rack tile picks it into the tray, or puts it back.
  toggleTile(at) {
    if (at >= this.round.pool.length) return;
    const pickedAt = this.tray.indexOf(at);
    if (pickedAt === -1) this.tray.push(at);
    else this.tray.splice(pickedAt, 1);
    this.draw();
  },

  // The word currently sitting in the tray.
  trayWord() {
    return this.tray.map((at) => this.round.pool[at]).join('');
  },
};

// Steal whatever is in the tray; when the round ends, give the player a
// beat to read the final banner, then show the end screen.
function stealTray() {
  if (!game.tray.length) return;
  const result = game.applySteal(game.trayWord());
  if (result.ok && game.round.over) {
    setTimeout(() => game.showScreen('end'), 1100);
  }
}

// Put every picked letter back into the rack.
function returnAll() {
  game.tray = [];
  game.draw();
}

// Shuffle is cosmetic: it only rearranges the rack display order by
// rotating the pool, it never changes which letters remain.
function shufflePool() {
  const pool = game.round.pool;
  if (pool.length > 1) game.round.pool = [...pool.slice(1), pool[0]];
  game.tray = [];
  game.draw();
}

// Keyboard play: type to pick letters, Backspace returns one, Enter steals.
document.addEventListener('keydown', (event) => {
  if (game.screen !== 'play') return;
  if (event.key === 'Enter') return stealTray();
  if (event.key === 'Backspace') {
    event.preventDefault();
    game.tray.pop();
    return game.draw();
  }
  if (event.key === 'Escape') return returnAll();
  const letter = event.key.toUpperCase();
  if (/^[A-Z]$/.test(letter)) {
    const at = game.round.pool.findIndex(
      (poolLetter, index) => poolLetter === letter && !game.tray.includes(index),
    );
    if (at !== -1) {
      game.tray.push(at);
      game.draw();
    }
  }
});

document.getElementById('play-button').addEventListener('click', () => {
  game.startRound(0);
  game.showScreen('play');
});
document.getElementById('steal-button').addEventListener('click', stealTray);
document.getElementById('return-button').addEventListener('click', returnAll);
document.getElementById('shuffle-button').addEventListener('click', shufflePool);
document.getElementById('again-button').addEventListener('click', () => {
  game.startRound(game.round.vaultIndex);
  game.showScreen('play');
});
document.getElementById('next-button').addEventListener('click', () => {
  game.startRound(game.round.vaultIndex + 1);
  game.showScreen('play');
});

// A ?shot= URL (the screenshot tool) takes over the opening screen.
if (!applyScreenshotPreset(game, window.location.search)) {
  game.showScreen('howto');
}
