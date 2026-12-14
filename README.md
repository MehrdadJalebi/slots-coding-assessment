# CONROO · Terminal slot capacity

A read-only dashboard for checking remaining terminal capacity and tracking reservation changes as they arrive. Built with Vue 3, TypeScript, Vuetify 3, and Vite.

[View the live demo](https://slots-coding-assessment.vercel.app/)

![Daily terminal schedule with capacity badges, a day selector, and the latest live slot update](docs/dashboard.png)

_Dashboard preview captured from the running app with sample data and simulated live updates in the default Europe/Berlin time zone._

## Quick start

Requires Node.js 22 or newer and npm.

```sh
npm ci
npm run dev
```

Open the URL Vite prints. The challenge API is configured by default. To use another compatible API, copy `.env.example` to `.env.local`, set `VITE_API_BASE_URL` to its HTTP(S) origin, and restart Vite. The API must allow browser requests from the dashboard origin for both REST and SSE.

Use the day view to inspect individual slots. The week view shows capacity across days at a glance, so terminal staff can compare alternatives without switching days one at a time. Selecting a slot opens its live details. **View slot** takes you to the latest changed slot in your current view. The dashboard supports English and German based on the assumption that terminal staff may work in either language. Assuming the terminal operates in Germany, the dashboard defaults to Europe/Berlin so staff coordinate using the same terminal-local clock regardless of their device settings. UTC remains selectable. The selected zone controls both time display and grouping by date. Overnight slots belong to their start day.

## Live data and recovery

1. The dashboard starts a `/timeSlots` request and opens the event stream. It validates incoming payloads and buffers updates by slot ID while the snapshot is pending.
2. Once loaded, the snapshot and buffered updates populate the schedule. Incoming events then update the matching slots, and the latest applied change drives the live summary.
3. EventSource reconnects automatically after a transient interruption. If the stream closes, the dashboard offers a manual reconnect while preserving known values. A failed initial snapshot can be retried.

The challenge API was observed to return the same baseline on subsequent REST reads. The app fetches the baseline once successfully per page load to avoid resetting newer counts. The protocol provides no confirmed snapshot revision or replay cursor. After an interruption, the dashboard flags possible gaps even when the stream reconnects. It also warns separately when an update cannot be applied, including malformed or schema-invalid events and updates rejected during initial loading. Reloading starts a new session from the baseline and resets the previous session’s warning. It does not recover the missed updates. Applying updates received during the initial request is best-effort because there is no shared revision to order them against the snapshot.

The browser connects directly to the challenge API because the dashboard uses a single upstream with browser-accessible REST and SSE endpoints. A backend proxy would be worth revisiting if authentication, same-origin access, or a server-side event history became necessary. Recovering a gap reliably would require a current snapshot, event replay, or a service that records the stream continuously.

## Project structure

| Area               | Responsibility                                                            |
| ------------------ | ------------------------------------------------------------------------- |
| `src/schedule/`    | Payload validation, capacity updates, time-zone grouping, and summaries   |
| `src/composables/` | Data loading and stream lifecycle, formatting, navigation, and highlights |
| `src/components/`  | Responsive schedule, connection status, controls, and details dialog      |
| `tests/`           | Vitest suites and a Chromium suite using controlled REST and SSE          |

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

The Chromium suite uses the production build plus a local fixture and a simulated EventSource, so it can reproduce disconnections without relying on the challenge service. It exercises slot updates, the retry and reconnect workflows, latest-slot navigation, keyboard controls, responsive layout, and axe checks for the day view, reconnecting state, and details dialog. Set `CHROMIUM_PATH` to use an existing compatible Chromium executable. GitHub Actions runs the checks on Node.js 22.

To run a single spec, use `npm run test:browser -- connection.spec.mjs`. Use `npm run test:browser -- --grep "retries a failed"` to select by test title, or add `--headed` to watch the browser.

The CONROO wordmark is a local copy of the public homepage asset. [Source](https://cdn.prod.website-files.com/664bafee9c14d3a1e880d626/664bcb541404e2bc8a5d5cd8_logo%20%283%29.svg)
