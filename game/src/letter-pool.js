// Letter pool arithmetic for LETTERLOOT.
//
// The vault is a multiset of letters. Every steal removes letters from the
// pool for good, so all of the game's tension lives in these few functions:
// what can still be formed, and when is the vault truly exhausted?

// Count how many times each letter appears in a word.
export function countLetters(word) {
  const counts = new Map();
  for (const letter of word) counts.set(letter, (counts.get(letter) || 0) + 1);
  return counts;
}

// Turn a word into a fresh pool: an array of single letters.
export function poolFromWord(word) {
  return [...word];
}

// Can this word be built from the letters still sitting in the pool?
export function canFormWord(pool, word) {
  if (word.length === 0 || word.length > pool.length) return false;
  const needed = countLetters(word);
  const available = countLetters(pool.join(''));
  for (const [letter, amount] of needed) {
    if ((available.get(letter) || 0) < amount) return false;
  }
  return true;
}

// Remove a word's letters from the pool. Returns a NEW pool array; the
// original is left untouched so the caller decides when to commit the steal.
export function removeWordLetters(pool, word) {
  const remaining = [...pool];
  for (const letter of word) {
    const at = remaining.indexOf(letter);
    if (at === -1) return null;
    remaining.splice(at, 1);
  }
  return remaining;
}

// Is there any dictionary word of 3+ letters still formable from this pool?
// When the answer is no, the round is over — the vault is empty of plays.
export function anyWordRemains(pool, wordSet) {
  if (pool.length < 3) return false;
  for (const word of wordSet) {
    if (word.length <= pool.length && canFormWord(pool, word)) return true;
  }
  return false;
}

// The letter of the vault word that appears least often — the rare one.
// Stealing a word that contains it pays the gold bonus. Ties break toward
// the letter that appears earliest in the vault word.
export function rarestLetterOf(word) {
  const counts = countLetters(word);
  let rarest = word[0];
  for (const letter of word) {
    if (counts.get(letter) < counts.get(rarest)) rarest = letter;
  }
  return rarest;
}
