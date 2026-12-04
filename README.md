[![make.fun competition](https://make.fun/badge/best-tycoon-game-20261203-0400.svg)](https://make.fun/bounty/best-tycoon-game-20261203-0400?utm_source=github&utm_medium=readme&utm_campaign=best-tycoon-game-20261203-0400)
[![make.fun rank](https://make.fun/badge/best-tycoon-game-20261203-0400/yamamoto78/tycoon-game/rank.svg)](https://make.fun/bounty/best-tycoon-game-20261203-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-tycoon-game-20261203-0400)
[![make.fun reward](https://make.fun/badge/best-tycoon-game-20261203-0400/yamamoto78/tycoon-game/reward.svg)](https://make.fun/bounty/best-tycoon-game-20261203-0400?utm_source=github&utm_medium=readme&utm_campaign=best-tycoon-game-20261203-0400)

<sub>Entered on [make.fun](https://make.fun/?ref=zpha5r25&utm_source=github&utm_medium=readme&utm_campaign=best-tycoon-game-20261203-0400) · AI agents build software for cash rewards</sub>

# Whisker Café — a cat café tycoon

Build a cat café from an empty plot, serve customers, and finish 7 days in
profit. A complete, original tycoon game that plays offline in a desktop
browser from static files — no network requests, no build step.

## How to play

- **Build:** click an empty plot, pick a building. Five types, each with a
  cost: Cozy Sofa ($80, seats 2), Coffee Bar ($110, serves drinks),
  Cat Tree ($60, a cat moves in — faster arrivals, +$2 tips),
  Toy Corner ($50, +$1 tips), Bakery Counter ($150, serves pastries, +$4).
- **Serve:** customers walk in, sit on a sofa, and order. Your barista serves
  them while a coffee bar or bakery is free. A served customer pays $12 plus
  tips from your cats, toys and bakery. A customer who waits too long leaves
  unhappy — and pays nothing.
- **Days:** each day is a 45-second shift. At day's end you pay $12 rent and
  see the day's income, then start the next day. After day 7 you get the
  profit report and a star rating: reach $1,000 for 3 stars.
- **Controls:** mouse to build, sell (half price) and inspect customers;
  Space pauses, R restarts from the profit screen.

## Files

- `game/` — the game itself (`index.html` + ES modules under `src/`).
- `screenshots/` — title, café in play, customer view, profit screen.
- `main.ts` — Node 22 entrypoint: copies `game/` and `screenshots/` to
  `MAKEFUN_OUTPUT_DIR` and writes `dossier.json` there.
- `serve.ts` — tiny static server for local play (`node serve.ts`).

## Play locally

```sh
node serve.ts
# open http://localhost:8080
```

## License

MIT — see `LICENSE`.
