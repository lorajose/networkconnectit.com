import assert from "node:assert/strict";
import { PrismaClient } from "@prisma/client";
import { requireEncryptedDatabaseSession } from "./database-tls.mjs";

const raw = new URL(process.env.DATABASE_URL);
if (process.env.CI !== "true" || raw.hostname !== "127.0.0.1" || raw.pathname !== "/operations_ci_test" || raw.username !== "operations_ci") {
  throw new Error("This test runs only against disposable local CI MySQL");
}
const env = { NCI_DATABASE_TLS_MODE: "required" };
const plain = new PrismaClient({ datasources: { db: { url: raw.toString() } } });
const encryptedUrl = new URL(raw.toString());
encryptedUrl.searchParams.set("sslaccept", "accept_invalid_certs");
const encrypted = new PrismaClient({ datasources: { db: { url: encryptedUrl.toString() } } });
try {
  // The normal unconfigured Prisma connection must not pass the TLS gate.
  await assert.rejects(requireEncryptedDatabaseSession(plain, env), /not encrypted/);
  assert.equal(await requireEncryptedDatabaseSession(encrypted, env), true);
  console.log("Disposable MySQL: rejected plaintext and verified nonempty Ssl_cipher on encrypted session");
} finally {
  await Promise.all([plain.$disconnect(), encrypted.$disconnect()]);
}
