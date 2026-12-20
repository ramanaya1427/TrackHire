import { connect } from "./db.js";
import { createApi } from "./api.js";
import express from "express";
const port = Number(process.env.PORT || 4100);
try {
  await connect();
} catch {
  console.error(
    "Unable to connect to MongoDB. Start the local service or set MONGODB_URI in .env and restart.",
  );
  process.exit(1);
}
const app = createApi();
if (process.argv.includes("--production")) app.use(express.static("dist"));
else {
  const { createServer } = await import("vite");
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: "spa",
  });
  app.use(vite.middlewares);
}
app.listen(port, "127.0.0.1", () =>
  console.log("TrackHire: http://127.0.0.1:" + port),
);
