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
Monster data is fetched at runtime from a 5etools site. The 2024 Monster Manual (`XMM`) is loaded by default, and any other bestiary source can be turned on under **Sources**.

### Configuration
These are set at build time:

| Env var | GitHub secret | Purpose |
|---|---|---|
| `VITE_FIVETOOLS_URL` | `FIVETOOLS_URL` | Site root, e.g. `https://5etools.ryu1.net`. Data is read from `<url>/data/`. |
| `VITE_FIVETOOLS_USERNAME` | `FIVETOOLS_USERNAME` | HTTP Basic auth username |
| `VITE_FIVETOOLS_PASSWORD` | `FIVETOOLS_PASSWORD` | HTTP Basic auth password |

If `VITE_FIVETOOLS_URL` is not set, the app falls back to the public GitHub mirror of the 5etools data, with no authentication.

- **Locally:** copy `.env.example` to `.env.local` and fill in the values (that file is git-ignored).
- **CI:** add the three secrets under *Settings → Secrets and variables → Actions*. `.github/workflows/deploy.yml` builds with them and deploys to GitHub Pages.

> **Warning:** this is a static site, so the credentials are written into the built JavaScript. Anyone who can open the deployed page can read them. Only deploy somewhere private, or use credentials that are fine to share with everyone who uses the app.
>
> The data server must also allow cross-origin requests from the app's origin. It needs to answer the `OPTIONS` preflight **without** requiring auth and return `Access-Control-Allow-Origin` and `Access-Control-Allow-Headers: Authorization`. This is not needed if the app is served from the same host.

## Development
```sh
npm install
npm run dev      # dev server
npm test         # unit tests (Vitest)
npm run build    # production build in dist/ (relative paths, GitHub Pages friendly)
```
