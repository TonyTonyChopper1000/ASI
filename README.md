# Friday, investment intelligence

Know first. Move first. A voice assistant for investors and innovators anywhere in the world. Ask a question by speaking, typing or tapping. Friday answers aloud and opens a report made for that question. This is the interface, running on sample data apart from the radar.

1. **Asleep.** The glass bubble waits. One tap wakes it, which browsers also require before a page may speak.
2. **Greeting.** Friday says hello and offers eight questions.
3. **Listening.** The bubble moves with each word.
4. **Thinking.** The bubble spins and stirs.
5. **Report.** The bubble moves to the corner, the answer is spoken, and the evidence fills the screen.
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
| `src/domain/` | Types and rules with no interface in them: understanding, answers, the eight questions |
| `src/data/` | The only door data comes through |
| `radar/` | The job that finds live signals. Runs in Node, never in the browser |
| `src/styles/` | All styles |

## Connect your own intelligence

Implement `ask(question, topic)` from `src/data/source.ts` against your API and return it from `src/data/index.ts`. It returns what Friday says and which report to open:

```ts
{ report: 'investors', sectorId: 'energy', investorId: null, say: 'Meet the electrolyser maker first.' }
```

Return `report: null` when there is no answer, and Friday offers the eight questions again. Until then, `src/domain/understand.ts` matches key words and `src/domain/answer.ts` writes the sentence.

Speaking and listening use the browser. Listening works in Chrome, Edge and Safari, needs a secure address (https or localhost), and may send audio to the browser maker. Elsewhere Friday works by typing. To use another speech service, replace `src/friday/voice.ts`.

## Live radar

```bash
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
npm run radar
```

This reads the last seven days of English news from GDELT's open files, keeps headlines from any country that name one of the sectors and an investment move, and has Claude pick the signals. It writes `public/data/signals.json`, which the app shows in place of the samples. It downloads about 2 GB and keeps none of it. Rebuild and deploy afterwards. Without the file the radar shows sample data, and says so.

The radar does not refresh by itself. Run the job again for newer news. If it fails, the last radar stays.

To choose signals without an API key, run `npm run radar -- --collect`, write the picks in the shape of `Findings` in `radar/classify.ts`, and run `npm run radar -- --picks picks.json`. An article's number is its place in `radar/.cache/articles.json`, counting from 1.

Only headlines are read. The link, outlet and date come from the article, and a company that is not in the headline is dropped. The words searched for are in `radar/queries.ts`, the rules for urgency in `radar/classify.ts`.

## Knowledge graph

`graph()` joins everything Friday knows. Each connection reads as a sentence, says whether it is live news or a sample, and links to its article. Ask "How is TSMC connected to Rheinmetall?", click a point, or search for one.

- `src/domain/knowledge.ts` builds the graph, finds names in a question and traces the way between two points.
- `src/reports/knowledge/` draws it in 3D on a canvas.
- Live connections come from `links` in `public/data/signals.json`. `npm run radar` writes them, and drops any name that is not in the headline.
- `src/data/sample/company.ts` is a made-up company with suppliers, policies and risks. Replace it, or return your own nodes and links from `graph()`.

## Add more live intelligence

1. Implement a method of `IntelligenceSource` (`src/data/source.ts`) against your API.
2. Return it from `src/data/index.ts`. Methods can move over one at a time, as `signals` has.
3. Change that block's `origin` label from "Sample data" to the real source.

Each panel loads and fails on its own.

API keys belong on your server. Anything in this app, including `VITE_` variables, is visible to visitors.

## Add a report

Add its id to `ReportId`, its component to `src/reports/index.ts`, its question to `src/domain/questions.ts` and its sentence to `src/domain/answer.ts`. TypeScript points out anything missed.

## Sample content

Everything in `src/data/sample/` is made up, except the Davos date. Replace it to set Friday up for one client: a fund, a company, a city or a country. Sites on the map come from each sector's `place` and need coordinates in `src/domain/world.ts`.
