# Development notes

Plain JavaScript modules, no build step. GitHub Pages serves the `main` branch as it is.

```
npm start    # http://localhost:8080
npm test     # scoring and content tests (Node 20 or newer)
```

| File | Holds |
|---|---|
| `js/stations/trauma.js` | The 42 steps, critical criteria, recommended order, every action, the examiner's instructions |
| `js/stations/trauma-scenarios.js` | The four scenarios: setup, examiner replies, what counts, what is dangerous |
| `js/engine.js` | One attempt: what is due, what an action earns, critical criteria, the report. No DOM |
| `js/store.js` | Progress in localStorage (`ems.v1`) and the review schedule (today, 1, 3, 7, 14 days) |
| `js/art/body.js` | The manikin outline, tap regions, zoom boxes |
| `js/ui/*` | Screens (Preact with htm, in `vendor/`) |

## Rules the design follows

- One clean manikin outline. No scene pictures, clothing, wounds or equipment drawings. The scenario exists only in the examiner's words.
- The setup never gives away what the candidate has to ask for.
- Yellow always means "here, now". Blue is what you say. Green is earned. Red is critical.
- Lists are shuffled on every run, so position is never a clue.
- Large type.

## Scoring

- Practice and Learn enforce `SEQUENCE`. Steps inside one group can go in any order.
- Exam blocks nothing. Points follow the sheet. Order costs points only through G2, G3 and G9; other late steps are listed in the debrief.
- G10 and G11 (competence, affect) need a human observer and are never marked.
- Each exam action adds the seconds in `cost` to the clock.

## Adding a scenario

Copy one in `trauma-scenarios.js` and change it. The tests walk every scenario in every mode and fail on a missing reply, an unreachable step or a wrong score.

## When files are added

List them in `sw.js` and raise the `CACHE` name, or they will be missing offline.
