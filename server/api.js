import express from "express";
import mongoose from "mongoose";
import { stages, validate, fields } from "../shared.js";

const schema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: true,
      trim: true,
      maxLength: fields.company,
    },
    role: { type: String, required: true, trim: true, maxLength: fields.role },
    location: { type: String, trim: true, maxLength: fields.location },
    stage: { type: String, enum: stages, required: true },
    applied: { type: String, required: true },
    interview: Date,
    notes: { type: String, maxLength: fields.notes },
  },
  { timestamps: true, versionKey: false },
);
export const Application = mongoose.model("Application", schema);

export function createApi(Model = Application) {
  const app = express();
  app.disable("x-powered-by");
  app.use(
    "/api",
    (req, res, next) => {
      res.set("Cache-Control", "no-store");
      if (!["localhost", "127.0.0.1", "::1", "[::1]"].includes(req.hostname))
        return res.status(403).json({ error: "Use localhost." });
      if (
        ["POST", "PUT", "PATCH"].includes(req.method) &&
        !req.is("application/json")
      )
        return res.status(415).json({ error: "Send JSON." });
      next();
    },
    express.json({ limit: "24kb" }),
  );
  const path = "/api/applications";
  app.param("id", (req, res, next, id) => {
    if (!mongoose.isObjectIdOrHexString(id))
      return res.status(400).json({ error: "Invalid application ID." });
    next();
  });
  function check(req, res, next) {
    const error = validate(req.body);
    if (error) return res.status(400).json({ error });
    // Accept only editable fields, never MongoDB operators or client IDs.
    const { company, role, stage, applied, location, notes, interview } =
      req.body;
    res.locals.entry = {
      company,
      role,
      stage,
      applied,
      location: location ?? "",
      notes: notes ?? "",
      interview: interview ?? null,
    };
    next();
  }
  app.get(path, async (req, res) =>
    res.json(await Model.find().sort({ applied: -1, _id: -1 }).lean()),
  );
  app.post(path, check, async (req, res) =>
    res.status(201).json(await Model.create(res.locals.entry)),
  );
  app.put(path + "/:id", check, async (req, res) => {
    const entry = await Model.findByIdAndUpdate(
      req.params.id,
      { $set: res.locals.entry },
      { returnDocument: "after", runValidators: true },
    );
    if (!entry)
      return res
        .status(404)
        .json({ error: "Application no longer exists. Refresh the page." });
    res.json(entry);
  });
  app.delete(path + "/:id", async (req, res) => {
    const entry = await Model.findByIdAndDelete(req.params.id);
    if (!entry)
      return res
        .status(404)
        .json({ error: "Application no longer exists. Refresh the page." });
    res.status(204).end();
  });
  app.use("/api", (req, res) =>
    res.status(404).json({ error: "Unknown endpoint." }),
  );
  app.use((err, req, res, next) => {
    if (err.status === 413)
      return res.status(413).json({ error: "Request too large." });
    if (err.status === 400 || err.name === "ValidationError")
      return res.status(400).json({ error: "Invalid application or JSON." });
    console.error("Request error:", err.name);
    res
      .status(503)
      .json({
        error: "Database unavailable. Check the connection and try again.",
      });
  });
  return app;
}
