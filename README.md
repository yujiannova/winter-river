# Winter River 寒江钓雪

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/yujiannova/winter-river/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/yujiannova/winter-river/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

Entry for [Make the best fishing game](https://make.fun/bounty/best-fishing-game-20261213-1200) on make.fun.

One lantern, one bamboo raft, a misty winter river. Cast far into deep
water for rarer fish, strike the moment the bobber dives, then reel while
keeping line tension inside the green band — surge too hard and the line
snaps. Seven species from Silver Crucian to the legendary Golden Arowana,
each weighed, priced and written into the catch journal. Sell the day's
worth at the lamp shop: a better rod, snow bait, and lamp oil to fish
longer into the dusk.

## Play

Serve `game/` with any static file server and open `index.html` in a desktop
browser. No network requests, no build step.

- Hold SPACE or mouse to charge the cast, release to throw
- SPACE / click the instant the bobber dives to strike
- Hold to reel, ease off during surges — tension gauge on the right
- L opens the catch journal and lamp shop (buy with click or keys 1-3)
- M mutes the plucked strings and splashes

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library.
