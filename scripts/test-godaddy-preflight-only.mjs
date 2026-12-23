import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const source = path.dirname(fileURLToPath(import.meta.url));
const migration = "20261205120000_fixture";
const sql = "SELECT 1;\n";
const checksum = createHash("sha256").update(sql).digest("hex");

function fixture(t) {
  const cwd = mkdtempSync(path.join(tmpdir(), "nci-godaddy-preflight-"));
  t.after(() => rmSync(cwd, { force: true, recursive: true }));
  const put = (file, contents = "") => {
    const target = path.join(cwd, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, contents);
  };
  put(".next/standalone/prisma-engine/libquery_engine-linux-musl-openssl-3.0.x.so.node");
  put(".next/server/middleware-manifest.json");
  put("node_modules/@prisma/engines/schema-engine-linux-musl-openssl-3.0.x");
  put("node_modules/next/dist/bin/next", 'console.log("[fixture] Next started")');
  put("node_modules/prisma/build/index.js", 'console.log("[fixture] Prisma CLI", ...process.argv.slice(2))');
  put("node_modules/@prisma/client/package.json", '{"type":"module","exports":"./index.js"}');
  put("node_modules/@prisma/client/index.js", `
    export class PrismaClient {
      async $queryRawUnsafe(query) {
        console.log("[fixture] audit SELECT");
        if (query.startsWith("SHOW SESSION STATUS")) return [{ Variable_name: "Ssl_cipher", Value: process.env.TEST_CIPHER ?? "TLS_AES_256_GCM_SHA384" }];
        if (query.startsWith("SELECT COUNT")) return [{ count: 1 }];
        if (!query.startsWith("SELECT id, migration_name")) throw new Error("Unexpected query");
        return JSON.parse(process.env.TEST_ROWS);
      }
      async $disconnect() {}
    }
  `);
  put("scripts/production-release-gate.mjs", 'console.log("[fixture] runtime gate"); process.exitCode = Number(process.env.TEST_GATE_STATUS || "0");');
  put(`prisma/migrations/${migration}/migration.sql`, sql);
  for (const name of ["start-godaddy.mjs", "audit-production-migration-history.mjs", "legacy-alert-history.mjs", "database-tls.mjs"]) {
    copyFileSync(path.join(source, name), path.join(cwd, "scripts", name));
  }
  return (options = {}) => {
    const { args = ["--preflight-only"], rows = [applied()], env = {} } = options;
    const r = spawnSync(process.execPath, ["scripts/start-godaddy.mjs", ...args], {
      cwd,
      encoding: "utf8",
      env: { PATH: process.env.PATH, NODE_ENV: "production", NCI_RUNTIME_ENV: "production", NCI_DATABASE_TLS_MODE: "required", DATABASE_URL: "mysql://fixture:fixture@database.invalid/test", TEST_ROWS: JSON.stringify(rows), ...env }
    });
    assert.ifError(r.error);
    return { status: r.status, output: r.stdout + r.stderr };
  };
}

function applied(overrides = {}) {
  return { migrationName: migration, checksum, finishedAt: "complete", appliedStepsCount: 1, ...overrides };
}

function assertDidNotStart(result) {
  assert.doesNotMatch(result.output, /\[fixture\] (Prisma CLI|Next started)/);
}

test("strict preflight passes when history matches and cannot reach migrations or Next", (t) => {
  const r = fixture(t)();
  assert.equal(r.status, 0, r.output);
  assert.match(r.output, /runtime gate[\s\S]*audit SELECT[\s\S]*No migration, recovery, or web server/);
  assertDidNotStart(r);
});

test("strict preflight blocks pending migrations and checksum mismatches", (t) => {
  const run = fixture(t);
  const pending = run({ rows: [] });
  assert.equal(pending.status, 1);
  assert.match(pending.output, /1 pending migration\(s\)/);
  assertDidNotStart(pending);
  const drift = run({ rows: [applied({ checksum: "different" })] });
  assert.equal(drift.status, 1);
  assert.match(drift.output, /checksum differs/);
  assertDidNotStart(drift);
});

test("strict preflight rejects unsafe mode, unknown args, recovery flags and failed runtime gate", (t) => {
  const run = fixture(t);
  for (const input of [
    { args: ["--preflight-only", "--extra"] },
    { env: { NODE_ENV: "development" } },
    { env: { NCI_RECOVER_NCI074: "1" } },
    { env: { TEST_GATE_STATUS: "1" } },
  ]) {
    const result = run(input);
    assert.equal(result.status, 1, result.output);
    assert.doesNotMatch(result.output, /audit SELECT/);
    assertDidNotStart(result);
  }
});

test("regular startup preserves the normal gate, migration audit and deployment order", (t) => {
  const r = fixture(t)({ args: [], rows: [] });
  assert.equal(r.status, 0, r.output);
  assert.match(r.output, /runtime gate[\s\S]*audit SELECT[\s\S]*Prisma CLI migrate deploy[\s\S]*Next started/);
});

test("GoDaddy npm start uses the existing-schema-only path and only launches Next after a PASS", (t) => {
  const pkg = JSON.parse(readFileSync(path.resolve(source, "../package.json"), "utf8"));
  assert.equal(pkg.scripts.start, "node scripts/start-godaddy.mjs --existing-schema-only");
  const args = pkg.scripts.start.split(" ").slice(2);
  const run = fixture(t);
  const clear = run({ args });
  assert.equal(clear.status, 0, clear.output);
  assert.match(clear.output, /runtime gate[\s\S]*audit SELECT[\s\S]*Skipping Prisma migrations and recovery[\s\S]*Next started/);
  assert.doesNotMatch(clear.output, /\[fixture\] Prisma CLI/);
  for (const options of [
    { rows: [] },
    { rows: [applied({ checksum: "different" })] },
    { rows: [applied({ finishedAt: null })] },
    { env: { NCI_RECOVER_NCI049: "1" } },
    { env: { TEST_GATE_STATUS: "1" } },
  ]) {
    const result = run({ args, ...options });
    assert.equal(result.status, 1, result.output);
    assertDidNotStart(result);
  }
});

test("GoDaddy strict startup rejects a nonencrypted session before migration reads or server startup", (t) => {
  const r = fixture(t)({ env: { TEST_CIPHER: "" } });
  assert.equal(r.status, 1, r.output);
  assert.match(r.output, /MySQL session is not encrypted/);
  assert.doesNotMatch(r.output, /verified encrypted MySQL session/);
  assertDidNotStart(r);
});
