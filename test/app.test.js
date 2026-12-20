import { test } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import { validate } from "../shared.js";
import { createApi, Application } from "../server/api.js";
const valid = {
  company: " Nova ",
  role: "Developer",
  applied: "2025-01-02",
  stage: "Applied",
};
test("accepts a complete application", () =>
  assert.equal(validate(valid), undefined));
test("accepts notes at the 2,000-character limit", () =>
  assert.equal(validate({ ...valid, notes: "x".repeat(2000) }), undefined));
for (const [name, bad] of Object.entries({
  whitespace: { role: "   " },
  type: { company: [] },
  date: { applied: "2025-02-30" },
  future: { applied: "2999-02-01" },
  stage: { stage: "New" },
  "notes with 2,001 characters": { notes: "x".repeat(2001) },
  mismatch: { interview: new Date().toISOString() },
  beforeApplication: {
    stage: "Interview",
    interview: "2024-01-01T00:00:00.000Z",
  },
}))
  test("rejects " + name, () => assert.ok(validate({ ...valid, ...bad })));
test(
  "API create, read, edit, clear interview, delete and errors",
  { skip: !process.env.TEST_MONGODB_URI },
  async (t) => {
    const conn = await mongoose
      .createConnection(process.env.TEST_MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
      })
      .asPromise();
    const Model = conn.model(
      "TestApplication",
      Application.schema,
      "test_" + randomUUID(),
    );
    const server = createApi(Model).listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));
    t.after(async () => {
      server.close();
      try {
        await Model.collection.drop();
      } finally {
        await conn.close();
      }
    });
    const send = (method, id = "", body = {}) =>
      fetch(
        "http://127.0.0.1:" +
          server.address().port +
          "/api/applications" +
          (id ? "/" + id : ""),
        {
          method,
          headers: { "Content-Type": "application/json" },
          body: ["GET", "DELETE"].includes(method)
            ? undefined
            : JSON.stringify(body),
        },
      );
    assert.equal((await send("POST", "", {})).status, 400);
    assert.equal((await send("DELETE", "oops")).status, 400);
    const created = await send("POST", "", {
      ...valid,
      stage: "Interview",
      interview: new Date().toISOString(),
    });
    assert.equal(created.status, 201);
    const entry = await created.json();
    assert.equal(entry.company, "Nova");
    assert.ok(entry.interview);
    const saved = await (await send("GET")).json();
    assert.equal(saved[0]._id, entry._id);
    const edit = await send("PUT", entry._id, {
      ...valid,
      stage: "Offer",
      notes: "Discuss start date",
    });
    assert.equal(edit.status, 200);
    const doc = await Model.findById(entry._id);
    assert.equal(doc.stage, "Offer");
    assert.equal(doc.interview, null);
    assert.equal(doc.notes, "Discuss start date");
    assert.equal((await send("DELETE", entry._id)).status, 204);
    assert.equal(await Model.countDocuments(), 0);
    assert.equal((await send("DELETE", entry._id)).status, 404);
    assert.equal((await send("PUT", entry._id, valid)).status, 404);

    await t.test(
      "text/plain DELETE removes an existing record and returns 404 on retry",
      async () => {
        const record = await Model.create(valid);
        const url =
          "http://127.0.0.1:" +
          server.address().port +
          "/api/applications/" +
          record.id;
        const remove = () =>
          fetch(url, {
            method: "DELETE",
            headers: { "Content-Type": "text/plain" },
            body: "ignored by the delete endpoint",
          });
        const response = await remove();
        assert.equal(response.status, 204);
        assert.equal(await response.text(), "");
        assert.equal(await Model.findById(record.id), null);
        assert.equal((await remove()).status, 404);
      },
    );
  },
);
