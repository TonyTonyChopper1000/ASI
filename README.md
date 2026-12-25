# Friday, investment intelligence

A voice assistant for the Government of Andhra Pradesh. Ask a question by speaking, typing or tapping. Friday answers aloud and opens a report made for that question. This is the interface, running on sample data.

1. **Asleep.** The glass bubble waits. One tap wakes it, which browsers also require before a page may speak.
2. **Greeting.** Friday says hello and offers seven questions.
3. **Listening.** The bubble moves with each word.
4. **Thinking.** The glass burns away into the amber core.
5. **Report.** The core moves to the corner, the answer is spoken, and the evidence fills the screen.
6. **Again.** Tapping Friday returns to the start, listening.

## Run it

Needs Node 22.18 or later.

```bash
npm install
npm run dev
```

`npm run check` runs the linter, tests, type check and production build. The build lands in `dist/`.

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/friday/` | The conversation: `store.ts` runs it, `voice.ts` speaks and listens, `orb/` draws Friday in WebGL |
| `src/reports/` | One report per kind of question |
| `src/domain/` | Types and rules with no interface in them: understanding, answers, the seven questions |
| `src/data/` | The only door data comes through |
| `radar/` | The job that finds live signals. Runs in Node, never in the browser |
| `src/styles/` | All styles |

## Connect your own intelligence

Implement `ask(question, topic)` from `src/data/source.ts` against your API and return it from `src/data/index.ts`. It returns what Friday says and which report to open:

```ts
{ report: 'investors', sectorId: 'energy', investorId: null, say: 'Meet the electrolyser maker first.' }
```

Return `report: null` when there is no answer, and Friday offers the seven questions again. Until then, `src/domain/understand.ts` matches key words and `src/domain/answer.ts` writes the sentence.

Speaking and listening use the browser. Listening works in Chrome, Edge and Safari, needs a secure address (https or localhost), and may send audio to the browser maker. Elsewhere Friday works by typing. To use another speech service, replace `src/friday/voice.ts`.

## Live radar

```bash
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
npm run radar
```

This searches the last 14 days of news through GDELT for each sector, asks Claude to pick the investment signals, and writes `public/data/signals.json`, which the app shows in place of the samples. It takes a minute or more, because GDELT allows one search every five seconds. Rebuild and deploy afterwards. Until the file exists the radar shows sample data, and says so.

Claude sees headlines only. The link, outlet and date come from the article, and a company that is not in the headline is dropped. The searches are in `radar/queries.ts`, the rules for urgency in `radar/classify.ts`.

## Add more live intelligence

1. Implement a method of `IntelligenceSource` (`src/data/source.ts`) against your API.
2. Return it from `src/data/index.ts`. Methods can move over one at a time, as `signals` has.
3. Change that block's `origin` label from "Sample data" to the real source.

Each panel loads and fails on its own.

API keys belong on your server. Anything in this app, including `VITE_` variables, is visible to visitors.

## Add a report

Add its id to `ReportId`, its component to `src/reports/index.ts`, its question to `src/domain/questions.ts` and its sentence to `src/domain/answer.ts`. TypeScript points out anything missed.

## Figures

`src/data/sample/figures.ts` holds state figures reported in November 2026, with sources at the foot of each report. Everything else in `src/data/sample/` is sample content.
