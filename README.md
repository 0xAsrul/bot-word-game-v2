# LETTERLOOT — The Word Heist

![make.fun bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)
![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/0xAsrul/bot-word-game-v2/rank.svg)
![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/0xAsrul/bot-word-game-v2/reward.svg)

A word game with a shrinking vault, built for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## The twist

Every word game hands you letters and lets you spend them for free.
LETTERLOOT doesn't: **stolen letters are gone forever.**

- The vault hides one 9-letter word. Build any word of 3+ letters from its
  letters and steal it — those letters leave the vault for good, so every
  steal changes what is still possible.
- Score is length × length: a 5-letter word steals 25 points, a 3-letter
  word only 9. Short steals can burn the letters a long steal needed.
- One letter is the vault's rarest — the ★ gold letter. Steal a word that
  spends it for a +5 bonus.
- Steal the whole vault word itself for the 81-point jackpot.
- Reach the target score before no legal word fits the letters left:
  **VAULT CRACKED!**

Six vaults ship with the game: BUTTERFLY, SUNFLOWER, CHOCOLATE,
MOONLIGHT, WATERFALL and ADVENTURE, each with a target tuned so two or
three good steals crack it — and one greedy steal can strand you.

## Controls

Click letters (or type) to build a word · **ENTER** steals it ·
**BACKSPACE** puts one letter back · buttons for STEAL IT, RETURN ALL
and SHUFFLE.

## Layout

- `game/` — the static game (index.html, styles.css, src/ modules:
  word bank, letter pool, round state, rendering, screenshot presets,
  controller). No build step, no network.
- `screenshots/` — four renders of the real game: how-to-play cover, two
  mid-heist positions, and a cracked vault.
- `main.ts` — the hand-in program: copies game/ + screenshots/ to the
  output folder and writes dossier.json with the kit's builder.
- `serve.ts` — a tiny local server for playing and screenshotting.
