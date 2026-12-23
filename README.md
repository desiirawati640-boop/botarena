[![make.fun](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/desiirawati640-boop/botarena/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/desiirawati640-boop/botarena/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

# BotArena — Sealed-Bid Duel Arena

Open game/index.html in desktop Chrome (or serve repo root). Autonomous bots duel over 30 sealed-bid delivery orders, twice with seats swapped. Screens: Arena, Replay, Leaderboard, Version comparison, Developer.

Bot interface: decide(state) -> integer bid | null. State: order size/ceiling/index, own remaining capacity, seat, orders left, revealed history. Valid bid: 3*size < bid <= ceiling with enough capacity. Add a bot on Developer screen.

## Run / hand in

Play: open `game/index.html` in a desktop browser (offline, no network, no dependencies).

Grader entry: `node main.ts` (Node 22+, standard library only, self-contained — no vendor/ needed). It copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json`. Locally: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
