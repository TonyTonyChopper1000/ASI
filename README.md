# Muggu

An investment intelligence and execution engine for the Government of Andhra Pradesh. This is the interface, running on sample data. "Muggu" is a working name.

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
| `src/features/` | One folder per module: its component, styles and logic |
| `src/data/` | The only door data comes through |
| `src/domain/` | Types and rules with no interface in them |
| `src/muggu/` | The drawing engine. Knows nothing about React or investment |
| `src/shared/` | Pieces used by several modules, including the current sector and investor |
| `src/app/` | Page order, header and footer |

## Add live intelligence

1. Implement a method of `IntelligenceSource` (`src/data/source.ts`) against your API.
2. Return it from `src/data/index.ts`. Methods can move over one at a time: `{ ...sampleSource, signals: fetchSignals }`.
3. Remove `<SampleNote />` from the module that is now live.

Each module loads and fails on its own, so one slow or broken service does not take the page down.

API keys belong on your server. Anything in this app, including `VITE_` variables, is visible to visitors.

## Add a module

Create `src/features/<name>/`, wrap it in `<Chapter>`, describe what the drawing should highlight with `useScene`, and place it in `src/app/App.tsx`. A new shape is one function in `src/muggu/forms.ts` returning 64 dots joined as a tree; the tests check that it draws as one unbroken line.

The drawing shows up to 7 sectors and the 8 best investors in each. Lists can hold more.

## Figures

`src/data/sample/figures.ts` holds state figures reported in November 2026, with sources linked in the page footer. Everything else in `src/data/sample/` is sample content.
