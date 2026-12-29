# Squishy Dumplings

A Kinwall activity about squishing soft dumplings, ages 4 and up. Everything is saved for each person.

- **Squish:** press, pull and squeeze the dumpling with one finger or several. Foam ones rise back slowly, mochi ones stretch, jelly ones wobble. Each squish is 1 point. Now and then it makes a wish ("Tap, tap, hooold!") worth 8 or 10.
- **New dumpling:** a mystery steamer that makes a dumpling up on the spot: one of 30 kinds, 12 colors, 8 kinds of eyes, 12 hats (or none), 10 floating effects (or none) and 3 ways to squish. You never get the same one twice. The first is free, the next costs 20 points, then 5 more each time up to 60. Some traits are rare, super rare or legendary, and after four everyday dumplings in a row the next is rare or better.
- **My dumplings:** up to 600, newest or rarest first, and a trait book of everything there is to find. Tap one to squish it; tap its name to give it your own.
- **Squish Song:** with four dumplings, hear a tune and squish it back, one note longer each time. A round is worth as many points as it has notes. One slip is forgiven.

These points are the game's own: they aren't chore points, and nothing here can spend those.

Sound starts with the first squish, and there's a button to turn it off (remembered for each person).

- `traits.js`: the sets each dumpling is mixed from, with how often each trait comes up. Add a line to add a trait; never change an `id`.
- `dumplings.js`: how the kinds, eyes and hats are drawn. `effects.js`: the floating effects.
- `squish.js`: the springs, and drawing them with WebGL (a simpler squash without it). `FEELS` sets how each kind moves.
- `game.js`: points, prices, steamers, wishes and the song. `sound.js`: the sounds, made in code.
- `app.js`: the screens. `kinwall.js`: Kinwall's SDK, unchanged.
- Tests: `node --test test/logic.test.js`.
- Preview: `python3 -m http.server 8000`, then open http://localhost:8000/dev/.
- Package: `scripts/package.sh` builds `kinwall-plugin.zip`.

## Installing and updating

In Kinwall (self-hosted), go to **Activities → Get more activities → From anywhere** and add this
repository's link, or upload `kinwall-plugin.zip`. Dumplings and points are kept across updates.

## Releasing a new version

1. Change `version` in `kinwall-plugin.json` (the `id` never changes).
2. Commit, then tag and push: `git tag v1.0.0 && git push origin main v1.0.0`.

The Release workflow runs the tests, builds the package and publishes the release.
