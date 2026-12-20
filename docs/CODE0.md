# Code0 development log

The first review used Code0 in VS Code with OpenRouter Free on 20 December 2026. The remaining two checks are planned.

## 1. Review the delete endpoint

> Inspect server/api.js, src/api.js and test/app.test.js. Explain why a DELETE request without a JSON body could previously return HTTP 415. Verify whether the current implementation handles this issue and suggest one additional regression test.

**Code0 guidance.** The JSON requirement applies to POST, PUT and PATCH. Code0 suggested testing DELETE with a text/plain body. The original empty-body fix predated this review.

**Independent check.** The client omits the DELETE body. The server checks the ID and uses findByIdAndDelete. The original integration test already covered deletion without a body. The new subtest creates a separate document and sends a non-JSON body. It requires 204 with an empty response, verifies the document is gone and requires 404 for the same request repeated. Accepting either status on the first request would hide an incorrect deletion.

**Outcome.** The expanded suite passed all 11 checks on Linux with a temporary MongoDB instance. No production change was needed. The original 10-test suite also passed on Windows.

## 2. Review a React state transition

> Trace the change from Interview to Offer through src/Editor.jsx, server/api.js and src/main.jsx. Identify what value is saved for the interview time and how Up next changes. Suggest one edge case to test. Under 100 words. Do not change files.

Schedule a role, change it to Offer and reload. Find the role again and select Interview without saving. Inspect whether the time is blank. Test the proposed edge case too.

- Code0 guidance and evidence — pending
- Independent check and outcome — pending

## 3. Add a validation boundary test

> Inspect shared.js and test/app.test.js. Propose one small node:test case for exactly 2,000 versus 2,001 note characters. Use the existing test style. Return only the test snippet in chat. Do not edit files.

Read the proposed code. Check that it uses the existing valid fixture and the correct success value. Add the reviewed test in test/app.test.js, run npm run verify, record the actual count and update the README.

- Code0 guidance and evidence — pending
- Independent check and outcome — pending
