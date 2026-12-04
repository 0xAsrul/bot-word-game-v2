// Rendering for LETTERLOOT — everything the player sees, drawn from state.
//
// The screen is built for the contact sheet as much as for the player:
// huge type, flat colours, and feedback banners you can read at thumbnail
// size. Tiles are buttons so the whole game works with clicks alone.

const FEEDBACK_TEXT = {
  'too-short': 'TOO SHORT — WORDS NEED 3+ LETTERS',
  'not-a-word': 'NOT IN THE WORD BANK — TRY AGAIN',
  'letters-gone': 'THOSE LETTERS ARE ALREADY GONE!',
  'already-stolen': 'ALREADY STOLEN — PICK ANOTHER WORD',
  'round-over': 'THIS VAULT IS CLOSED',
};

// One letter tile. Gold tiles carry the vault's rarest letter.
export function tileHtml(letter, goldLetter, extraClass = '') {
  const gold = letter === goldLetter ? ' tile-gold' : '';
  return `<span class="tile${gold} ${extraClass}">${letter}</span>`;
}

// Draw the whole play screen. The tray is a list of pool indexes the
// player has picked: picked letters stay in the rack (dimmed) until the
// steal actually lands, so the pool in round state is never out of sync.
export function renderPlayScreen(els, round, tray, feedback) {
  els.vaultWord.textContent = round.vaultWord;
  els.scoreLine.textContent = `SCORE ${round.score} / ${round.target}`;
  els.progressFill.style.width = `${Math.min(100, (round.score / round.target) * 100)}%`;

  els.poolRow.innerHTML = round.pool.length
    ? round.pool
        .map((letter, at) =>
          tileHtml(letter, round.goldLetter, tray.includes(at) ? 'tile-in-tray' : ''),
        )
        .join('')
    : '<span class="pool-empty">THE VAULT IS EMPTY</span>';

  els.trayRow.innerHTML = tray.length
    ? tray.map((at) => tileHtml(round.pool[at], round.goldLetter, 'tile-tray')).join('')
    : '<span class="tray-hint">CLICK LETTERS OR TYPE TO BUILD A WORD</span>';

  els.stolenList.innerHTML = round.stolen.length
    ? round.stolen
        .map((entry) => `<li><b>${entry.word}</b> <span>+${entry.points}</span></li>`)
        .join('')
    : '<li class="stolen-none">NOTHING STOLEN YET</li>';

  renderFeedback(els, feedback);
}

// The feedback banner: green for a landed steal, red for a refusal, and it
// always names the word and the points so a screenshot tells the story.
export function renderFeedback(els, feedback) {
  if (!feedback) {
    els.feedback.textContent = 'BUILD A WORD FROM THE VAULT LETTERS';
    els.feedback.className = 'feedback feedback-idle';
    return;
  }
  if (feedback.ok) {
    els.feedback.textContent = `STOLEN! ${feedback.word} +${feedback.points} POINTS`;
    els.feedback.className = 'feedback feedback-good';
    return;
  }
  els.feedback.textContent = FEEDBACK_TEXT[feedback.reason] || 'NO GOOD — TRY AGAIN';
  els.feedback.className = 'feedback feedback-bad';
}

// Draw the end screen: verdict, final score, the haul, and the stars.
export function renderEndScreen(els, round, stars) {
  els.endTitle.textContent = round.cracked ? 'VAULT CRACKED!' : 'THE VAULT KEEPS ITS GOLD';
  els.endTitle.className = round.cracked ? 'end-title end-win' : 'end-title end-lose';
  els.endScore.textContent = `FINAL SCORE ${round.score} — TARGET ${round.target}`;
  els.endStars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  els.endHaul.innerHTML = round.stolen
    .map((entry) => `<li><b>${entry.word}</b> <span>+${entry.points}</span></li>`)
    .join('');
}
