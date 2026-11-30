[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/2099818422a-gif/lullock-20261130/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/2099818422a-gif/lullock-20261130/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Built for the [Lullock bounty on make.fun](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).

# Lullock — a slow puzzle for switching off

A complete, original, playable web app that runs in desktop Chrome from
its own files, with no install and no network. One session is one slow
rotating puzzle that gradually dims and quiets and ends on a short
breathing cue. There is no score, no timer, no fail state and no fast
action: the whole point is a calm wind down for an adult who plays to
switch off.

## How to open it

Serve `game/` with any static HTTP server and open `index.html`, for
example:

```sh
cd game && python3 -m http.server 8080
```

then open http://localhost:8080 in desktop Chrome. Every script, image
and sound the page loads is a file under `game/` or generated in the
browser; nothing is fetched from the network.

## How it plays

Three rings turn around a soft moon, each carrying one small star. Drag
a ring with the mouse, or pick a ring with `1` `2` `3` and turn it with
the arrow keys. When a star rests at the top it settles with a soft
chime. Settle all three stars and the night dims and quiets with you,
then a breathing cue closes the session: four slow breaths, in for four,
held for two, out for six. `M` mutes the sound, `R` starts a new night.

## The files

- `game/index.html` — the page shell and its canvas.
- `game/src/config.js` — the palette, the rings, the timings.
- `game/src/random.js` — the seeded random source, so a seed always
  deals the same night.
- `game/src/puzzle.js` — the rings: turning, settling, locking.
- `game/src/dimmer.js` — the one number that darkens the scene and
  quiets the sound, eased instead of jumped.
- `game/src/audio.js` — the sound, grown in the browser with WebAudio:
  a low pad and a soft chime, no audio files.
- `game/src/breathing.js` — the closing breathing cue.
- `game/src/render.js` — the picture: sky, moon, rings, words.
- `game/src/input.js` — mouse drag and keyboard.
- `game/src/shots.js` — the four screenshot scenes (`?shot=`).
- `game/src/main.js` — the session: title, play, breathing, rest.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored library.
- `screenshots/` — four real renders of the app in a browser: the
  puzzle near its start, dimmed later on, the breathing cue, and the
  closing screen.

## Screenshots

The four shots are staged by the game itself (`?shot=start|mid|
breathing|end&seed=1`): each one sets the real game state, so every
frame is what a real session looks like at that point.
