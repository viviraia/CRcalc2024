# D&D 2024 Encounter Calculator

Web app that rates combat encounters using the **2024 Dungeon Master's Guide** rules, with monsters loaded live from [5e.tools](https://5e.tools) data.

![screenshot](docs/screenshot.png)

## How the 2024 rules work
1. Each character has an **XP budget** for Low, Moderate and High difficulty, based on their level.
2. The party's budget is the sum of every character's budget, so parties with mixed levels work too.
3. Add up the XP of all monsters. The 2014 encounter multiplier is **gone** in 2024, so the raw total is compared to the budget.

The app shows the difficulty (Trivial / Low / Moderate / High / Beyond High), the total XP, and an **equivalent CR**: the highest CR a single monster could have and still fit within the encounter's total XP. The 2024 rules have no official "encounter CR", so this number is only a reference point.

Monsters with a lair can be toggled to use their in-lair XP.

## Data
Monster data is fetched at runtime from the 5etools GitHub mirror (`5etools-mirror-3/5etools-src`), because 5e.tools does not allow cross-origin requests. The 2024 Monster Manual (`XMM`) is loaded by default, and any other bestiary source can be turned on under **Sources**.

## Development
```sh
npm install
npm run dev      # dev server
npm test         # unit tests (Vitest)
npm run build    # production build in dist/ (relative paths, GitHub Pages friendly)
```
