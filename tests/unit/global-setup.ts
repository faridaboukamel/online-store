import { execSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";

/** Builds an empty database from the real migrations before the tests start. */
export default function setup() {
  rmSync(".test/unit.db", { force: true });
  mkdirSync(".test", { recursive: true });
  execSync("npx prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL: "file:./.test/unit.db" },
    stdio: "pipe",
  });
}
