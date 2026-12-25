# ASI investment intelligence

A dashboard that helps the Government of Andhra Pradesh find investors, prepare meetings and get commitments built. This is the interface, running on sample data.

## Run it

Needs Node 22 or later.

```bash
npm install
npm run dev
```

`npm run check` runs the linter, tests, type check and production build. The build lands in `dist/`.

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/features/` | One folder per view: overview, radar, investors, meeting, commitments |
| `src/data/` | The only door data comes through |
| `src/domain/` | Types and rules with no interface in them |
| `src/shared/` | Pieces used by several views, and the workspace state |
| `src/app/` | Navigation, search and footer |
| `src/styles/` | Colours, type and common elements |

## Add live intelligence

1. Implement a method of `IntelligenceSource` (`src/data/source.ts`) against your API.
2. Return it from `src/data/index.ts`. Methods can move over one at a time: `{ ...sampleSource, signals: fetchSignals }`.
3. Change that panel's `origin` label from "Sample data" to the real source.

Each panel loads and fails on its own.

API keys belong on your server. Anything in this app, including `VITE_` variables, is visible to visitors.

## Add a view

Create `src/features/<name>/<Name>View.tsx` with a default export and add one line to `src/app/views.ts`. It becomes its own download, opened when first needed.

## Figures

`src/data/sample/figures.ts` holds state figures reported in November 2026, with sources in the page footer. Everything else in `src/data/sample/` is sample content.
