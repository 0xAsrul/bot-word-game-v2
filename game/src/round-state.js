// Round state for LETTERLOOT — one vault, one crew, one shrinking pool.
//
// A round starts with a full vault word. Each accepted steal scores the
// square of its length, so long words pay wildly more than short ones, and
// every stolen letter leaves the vault forever. The round ends the moment
// no dictionary word of 3+ letters can still be formed from what is left.

import { VAULT_WORDS, WORD_SET } from './word-bank.js';
import {
  anyWordRemains,
  canFormWord,
  poolFromWord,
  rarestLetterOf,
  removeWordLetters,
} from './letter-pool.js';

export const GOLD_BONUS = 5;
export const MIN_WORD_LENGTH = 3;

// Score for one steal: length squared, plus the gold bonus when the word
// spends the vault's rarest letter.
export function scoreForWord(word, goldLetter) {
  const base = word.length * word.length;
  return word.includes(goldLetter) ? base + GOLD_BONUS : base;
}

// Start a round on a chosen vault (defaults to the first one).
export function createRound(vaultIndex = 0) {
  const vault = VAULT_WORDS[vaultIndex % VAULT_WORDS.length];
  return {
    vaultIndex,
    vaultWord: vault.word,
    target: vault.target,
    goldLetter: rarestLetterOf(vault.word),
    pool: poolFromWord(vault.word),
    stolen: [], // [{ word, points }] in the order they were taken
    score: 0,
    over: false,
    cracked: false,
  };
}

// Try to steal a word. Returns { ok, reason, points } and mutates the round
// only when the steal is legal. Reasons are stable strings the UI turns
// into big, readable feedback.
export function stealWord(round, rawWord) {
  const word = String(rawWord || '').toUpperCase().trim();
  if (round.over) return { ok: false, reason: 'round-over', points: 0 };
  if (word.length < MIN_WORD_LENGTH) return { ok: false, reason: 'too-short', points: 0 };
  if (round.stolen.some((entry) => entry.word === word)) {
    return { ok: false, reason: 'already-stolen', points: 0 };
  }
  if (!canFormWord(round.pool, word)) return { ok: false, reason: 'letters-gone', points: 0 };
  if (!WORD_SET.has(word)) return { ok: false, reason: 'not-a-word', points: 0 };

  const points = scoreForWord(word, round.goldLetter);
  round.pool = removeWordLetters(round.pool, word);
  round.stolen.push({ word, points });
  round.score += points;
  refreshRoundEnd(round);
  return { ok: true, reason: 'stolen', points };
}

// After every steal, decide whether the heist is finished: the crew wins
// the moment the target is reached, and the round closes when no legal
// word can still be formed from the letters left behind.
export function refreshRoundEnd(round) {
  if (round.score >= round.target) {
    round.over = true;
    round.cracked = true;
    return;
  }
  if (!anyWordRemains(round.pool, WORD_SET)) {
    round.over = true;
    round.cracked = false;
  }
}

// Star rating for the end screen: crack the vault for three, come within
// ten points for two, anything else for one.
export function starRating(round) {
  if (round.cracked) return 3;
  if (round.score >= round.target - 10) return 2;
  return 1;
}
