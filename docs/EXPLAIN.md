# Practical interview guide

## What problem does this solve?

A placement applicant needs to remember where they applied and which interview is next. TrackHire keeps each company and role together with the application date, stage and notes. Its next-interview list uses the same records as the dashboard.

## How is a record saved?

1. Editor keeps the draft in React state so typing does not change the saved list.
2. Submitting converts the local interview time to UTC, checks the fields and calls commit.
3. The client sends a JSON POST or PUT. The Express handler validates again because clients can call the API directly.
4. Mongoose writes only allowed fields to MongoDB. The returned document has a generated ID.
5. React replaces the matching item with the server response. Counts and interview cards derive from the updated list. Failed saves keep the draft.

## Why separate date and date-time?

An application date should stay on the same calendar day. A scheduled interview is an instant. Displaying that instant in the browser time zone avoids manually adding an offset. The current validation expects a local server in the same time zone.

## What bug was fixed?

The first API test included a JSON body on DELETE. The browser sent none. Express rejected the real request with 415. The fix scoped content-type checks to write methods that carry data and changed the regression test to send an empty request. A successful 204 has no JSON to parse.

## What would change for public deployment?

Add authentication, enforce record ownership on every query, move pagination to MongoDB, add indexes based on measured queries and decide how multiple interview rounds should be represented. The current application is intentionally local.
