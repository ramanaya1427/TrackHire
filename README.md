# TrackHire

A personal MERN application tracker for students managing placement drives. Keep each role, application date, stage, next interview and preparation notes in one record. The dashboard answers two questions at a glance. Where are my applications, and which interview needs attention next?

![TrackHire dashboard with fictional job applications](docs/dashboard.png)

## Quick start

Use Node.js 24 LTS and npm. Extract the ZIP and open the folder containing package.json in VS Code. In Terminal → New Terminal, run these commands one at a time.

```sh
npm ci
npm run demo
```

Open [TrackHire locally](http://127.0.0.1:4100). Leave the terminal open. On Windows, use npm.cmd instead of npm if PowerShell blocks the npm script.

Demo mode builds the React client, starts a real temporary MongoDB process on loopback, adds 12 fictional applications and serves the app through Express. The first launch downloads a platform-specific MongoDB binary and needs internet access. No Atlas account or .env file is needed. Refreshing the page preserves changes. Stopping the demo with Ctrl+C discards its temporary database.

## A 90-second walkthrough

1. Choose **Add application** and enter a company, role and application date.
2. Set the stage to **Interview**, choose a future time and add a preparation note. Save.
3. Open **Interviews**. Select the scheduled role and change the stage to **Offer**. The appointment disappears and the offer count rises.
4. Return to **Dashboard**, filter by Offer and search for the company. Reload the page to verify persistence.
5. Click the row, select Delete and try Cancel. Repeat and confirm to remove it.

[Interview editor](docs/editor.png) · [Mobile layout](docs/mobile.png)

## Persistent local development

Use a running MongoDB Community server or a personal Atlas database. To override the default local URI, copy .env.example to .env in the project root. On Windows use this PowerShell command.

```powershell
Copy-Item .env.example .env
```

Set MONGODB_URI to your own connection string including a database name. The default is mongodb://127.0.0.1:27017/trackhire. Keep secrets out of Git and chat prompts. The browser uses the same origin as the API. Only the server reads the database URI.

```sh
npm run seed
npm run dev
```

Seeding is optional and skips a nonempty collection. Development mode serves Vite through Express. Refresh the browser after frontend changes. To run the compiled version against persistent MongoDB, stop dev and run npm run build followed by npm start. If port 4100 is busy, set PORT in .env. If the demo binary cannot download, use the persistent option with an installed MongoDB server.

## Architecture

| Layer | Implementation | Responsibility |
| --- | --- | --- |
| Dashboard | React, Vite, CSS, Lucide, DM Sans | src/main.jsx derives counts, a stage breakdown, search, stage filters, pagination, date ordering and upcoming interviews from one list. |
| Editor | React and native dialog | src/Editor.jsx handles create, update, delete confirmation, date conversion and field errors. |
| HTTP | Fetch | src/api.js handles JSON, empty 204 responses and network failures. |
| Rules | JavaScript | shared.js supplies the same stage list, length limits and date rules to client and server. |
| Server | Node.js, Express 5 | server/index.js connects before listening. server/api.js validates input and returns JSON errors. |
| Storage | MongoDB and Mongoose | A single applications collection stores one document per role. Stage and interview are updated together. |

The application date is a calendar day (YYYY-MM-DD). Interview time is a UTC instant rendered in local time. The UI lets a pending interview exist without a time. Only scheduled future interviews appear in Up next. The dashboard counts every record in its stage, including unscheduled interviews.

## HTTP API

| Method | Route | Success |
| --- | --- | --- |
| GET | /api/applications | 200, array sorted by application date and ID |
| POST | /api/applications | 201, created record |
| PUT | /api/applications/:id | 200, updated record with all editable fields supplied |
| DELETE | /api/applications/:id | 204, empty body |

Example POST or PUT body

```json
{
  "company": "Example Labs",
  "role": "Developer Intern",
  "location": "Mumbai",
  "applied": "2026-01-12",
  "stage": "Applied",
  "interview": null,
  "notes": "Review React state updates"
}
```

Company and role are required after trimming. Valid stages are Applied, Interview, Offer and Rejected. An optional interview must be an ISO timestamp with milliseconds and Z. Invalid fields and malformed IDs return 400. Missing records return 404. Oversized payloads return 413. POST and PUT require JSON (415). The client displays an error and keeps the draft on a failed save.

## Verification and debugging

```sh
npm run verify
npm run build
```

The verify command launches an isolated MongoDB and runs ten validation tests plus one integration test with a nested non-JSON DELETE regression check covering the full API lifecycle, stored values, invalid IDs, missing records and clearing an appointment. Plain npm test runs the validation tests and skips database integration unless TEST_MONGODB_URI is set in the shell. Integration uses a unique test collection and drops it at the end.

During browser testing, DELETE failed with 415. The original middleware required JSON even for bodyless deletes. The request check now applies only to methods carrying JSON. The regression test sends an empty DELETE and verifies that the record disappears. See [testing notes](docs/TESTING.md).

## AI development experience

ChatGPT Codex assisted with implementation, tests and documentation. Three Code0 reviews in VS Code helped refine the project.

1. **DELETE handling** — Added a non-JSON request check that verifies deletion and a 404 on retry.
2. **Interview scheduling** — Traced the change to Offer across React, Express and MongoDB and checked that the old appointment clears.
3. **Notes validation** — Added the missing acceptance test for 2,000 characters alongside the existing 2,001-character rejection case.

See the [development log](docs/CODE0.md) for screenshots, independent checks and outcomes.

## Limitations

TrackHire is a single-user local app without accounts or access controls. Keep the server on loopback. The application assumes the browser and local server share a time zone. Filtering and pagination run in the browser, which suits a personal list. Only one interview time per application is stored. Reminders appear inside the app. No email or calendar notifications are sent. Saving an older copy in a second tab can overwrite newer changes.
