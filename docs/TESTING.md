# Verification record

The packaged baseline was exercised on Linux with Node 24 and Chromium. The final automated run includes the Code0 review changes. Windows-specific steps are provided in the README.

| Check | Observed |
| --- | --- |
| npm run verify | 12 passed including both notes boundaries and the non-JSON DELETE subtest, 0 failed, 0 skipped against temporary MongoDB 7.0.28. |
| npm run build | Vite generated the production assets. |
| Seeding | Added 12 fictional roles. A second run left the existing collection intact. |
| Search, pagination, filter | Advanced and returned between pages. The Offer filter found two sample roles. A company search found the added role. |
| Create and reload | Scheduled a future interview. The local time matched after reload. |
| Stage transition | Saved Offer, reopened the entry and selected Interview. The old appointment was cleared. |
| Delete | Confirmed deletion, observed an empty search result, then cleared the filter. |
| Schedule | Three seeded upcoming interviews remained. Clicking an event opened the correct editor. |
| Responsive layout | Checked 1440-pixel and 390-pixel viewports. No page-level horizontal overflow at 390 pixels. |

Run the README walkthrough to repeat the visual checks. The automatic suite is in test/app.test.js. The browser checks are separate from npm run verify.
