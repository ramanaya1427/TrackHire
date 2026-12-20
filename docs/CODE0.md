# Code0 development log

These checks are planned. Record the provider, date, actual guidance, verification and outcome after each run. Paste each prompt separately into the CodeZero extension in the TrackHire workspace. Save screenshots without personal details or credentials. Do not include a suggestion as completed work until you have checked it.

## 1. Review the delete endpoint

> Read server/api.js, src/api.js and test/app.test.js. Explain why a bodyless DELETE could return 415 with a global JSON check. Does this implementation prevent that regression? Cite the relevant checks and suggest one extra regression test. Reply in under 100 words. Do not change files.

Verify by running npm run verify and checking the DELETE response and subsequent collection count. Also try cancelling and confirming deletion in the browser.

- Code0 guidance and evidence — pending
- Independent check and outcome — pending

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
