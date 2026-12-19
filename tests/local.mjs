import { execFileSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import {
  mkdirSync,
  mkdtempSync,
  writeFileSync,
  unlinkSync,
  readFileSync,
  readdirSync,
  rmSync,
} from "node:fs";
import path from "node:path";
import pg from "pg";

const run = (cmd, args) => execFileSync(cmd, args, { stdio: "inherit" });
const child = (cmd, args) =>
  new Promise((resolve, reject) => {
    const p = spawn(process.execPath, [cmd, ...args], { stdio: "inherit" });
    p.on("error", reject);
    p.on("exit", (code) =>
      code === 0 ? resolve() : reject(Error(cmd + " exited " + code)),
    );
  });
mkdirSync("coverage/audit", { recursive: true });
const dir = mkdtempSync(path.resolve("coverage/audit/pg-"));
const key = () => randomBytes(32).toString("hex");
const pw = key();
const pwfile = dir + ".pw";
const base = "http://127.0.0.1:3198";
Object.assign(process.env, {
  DATABASE_URL: "postgresql://atelier_test:" + pw + "@localhost:55479/postgres",
  BETTER_AUTH_URL: base,
  NEXT_PUBLIC_APP_URL: base,
  BETTER_AUTH_SECRET: key(),
  NEXT_TELEMETRY_DISABLED: "1",
  ATELIER_QA: "1",
});
const sql = new pg.Client({ connectionString: process.env.DATABASE_URL });
let started = false,
  server;
try {
  writeFileSync(pwfile, pw, { mode: 0o600 });
  try {
    run("initdb", [
      "-D",
      dir,
      "-U",
      "atelier_test",
      "-A",
      "scram-sha-256",
      "--pwfile=" + pwfile,
      "--locale=C",
      "-E",
      "UTF8",
      "--no-sync",
    ]);
  } finally {
    unlinkSync(pwfile);
  }
  run("pg_ctl", [
    "-D",
    dir,
    "-l",
    path.join(dir, "test.log"),
    "-o",
    "-p 55479 -h 127.0.0.1",
    "-w",
    "start",
  ]);
  started = true;
  await sql.connect();
  for (const file of readdirSync("drizzle")
    .filter((f) => f.endsWith(".sql"))
    .sort()) {
    await sql.query(readFileSync("drizzle/" + file, "utf8"));
  }
  const preload = path.resolve("tests/local-db.cjs");
  await child("--require", [preload, "--import", "tsx", "src/db/seed.ts"]);
  const next = "node_modules/next/dist/bin/next";
  if (process.argv.includes("--build"))
    await child("--require", [preload, next, "build"]);
  server = spawn(
    process.execPath,
    ["--require", preload, next, "start", "-H", "127.0.0.1", "-p", "3198"],
    { stdio: "inherit" },
  );
  for (let i = 0; i < 90; i++) {
    if (server.exitCode !== null) throw Error("Test server stopped");
    if (
      await fetch(base + "/favicon.ico")
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    await new Promise((r) => setTimeout(r, 500));
  }
  if (server.exitCode !== null) throw Error("Test server unavailable");
  await child(
    process.argv.includes("--recheck")
      ? "tests/recheck.mjs"
      : "tests/browser.mjs",
    process.argv.slice(2),
  );
  if (!process.argv.includes("--baseline")) {
    const before = await sql.query("select count(*) from newsletter_request");
    await sql.query(
      readFileSync("drizzle/rollback/0001_integrity.sql", "utf8"),
    );
    const after = await sql.query(
      "select count(*) from newsletter_request_archive",
    );
    if (before.rows[0].count !== after.rows[0].count)
      throw Error("Rollback failed to retain requests");
    console.log("PASS migration rollback preserved requests");
  }
} finally {
  server?.kill();
  await sql.end();
  if (started) {
    run("pg_ctl", ["-D", dir, "-m", "fast", "-w", "stop"]);
    if (
      path.dirname(dir) === path.resolve("coverage/audit") &&
      path.basename(dir).startsWith("pg-")
    )
      rmSync(dir, { recursive: true });
  }
}
