# black-friday-deal-finder-01

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/rizkyptrp/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/rizkyptrp/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

FridayFind is a Black Friday deal finder: 51 verified real deals across Amazon, Best Buy, Walmart and Target, each with its sale price, usual price, discount and the time its price was checked. It has working search and filters by category, store and discount, sorting, an honest computed verdict on every deal (new low, strong price, or routine/inflated sale, with the evidence shown), and cross-store comparison for the same product.

## Run it

The site is plain static files in `app/` — serve that folder with any static HTTP server and open `index.html`:

```sh
cd app && python3 -m http.server 8000
```

To build the hand-in output (copies `app/` and `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
