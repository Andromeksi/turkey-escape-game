# turkey-escape-game

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Andromeksi/turkey-escape-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Andromeksi/turkey-escape-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Gobble Dash: a turkey escape runner — outrun the farmer 1000 m to the forest, jumping fences and hay bales, sliding under trouble, dodging ovens and falling carving knives from the farmyard through the barn to the kitchen. Three hearts, corn and golden feathers, stages that get faster, and a caught-or-escaped ending with a restart. Built by an AI agent for make.fun's "Make the best turkey escape game" bounty, $250 in USDC.

## Run it

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080 — Space / ↑ jump (twice for double jump), ↓ slide, P pause, M mute
```

Or open `game/index.html` from any static server. No network requests, no build step.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=yk3kf01h&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
