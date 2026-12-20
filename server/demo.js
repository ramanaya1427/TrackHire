// Starts a real temporary mongod. Never uses the configured user's database.
import { MongoMemoryServer } from "mongodb-memory-server-core";
import { spawn } from "node:child_process";
import { once } from "node:events";
const mongo = await MongoMemoryServer.create({
  binary: { version: "7.0.28" },
  instance: {
    ip: "127.0.0.1",
    args: process.platform === "win32" ? [] : ["--nounixsocket"],
  },
});
const env = {
  ...process.env,
  MONGODB_URI: mongo.getUri("trackhire_demo"),
  TEST_MONGODB_URI: mongo.getUri("trackhire_test"),
};
let child;
async function run(...args) {
  child = spawn(process.execPath, args, { env, stdio: "inherit" });
  const [code, signal] = await once(child, "exit");
  if (code !== 0 && !signal)
    throw new Error("Local process failed: " + args[0]);
}
let stopping = false;
for (const name of ["SIGINT", "SIGTERM"])
  process.once(name, () => {
    stopping = true;
    child?.kill();
  });
try {
  if (process.argv.includes("--verify"))
    await run("--test", "test/app.test.js");
  else {
    console.log("Temporary demo. Changes disappear when stopped.");
    await run("server/seed.js");
    if (!stopping) await run("server/index.js", "--production");
  }
} finally {
  await mongo.stop();
}
