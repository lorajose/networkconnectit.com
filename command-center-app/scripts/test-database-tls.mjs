import assert from "node:assert/strict";
import { test } from "node:test";
import { prepareDatabaseUrl, requireEncryptedDatabaseSession } from "./database-tls.mjs";

const url = "mysql://user:p%40ss%2Fword@db.example:3307/existing%2Ddatabase?connection_limit=8&pool_timeout=10";
const parse = (env) => new URL(prepareDatabaseUrl(env).databaseUrl);

test("provider-injected URL receives required TLS without changing credentials or connection parameters", () => {
  const before = new URL(url);
  const after = parse({ DATABASE_URL: url, NCI_DATABASE_TLS_MODE: "required" });
  for (const key of ["protocol", "username", "password", "hostname", "port", "pathname"]) {
    assert.equal(after[key], before[key], key);
  }
  for (const [key, value] of before.searchParams) assert.equal(after.searchParams.get(key), value);
  assert.equal(after.searchParams.get("sslaccept"), "accept_invalid_certs");
});

test("strict mode is preserved under required policy and enforced for verified modes", () => {
  assert.equal(parse({ DATABASE_URL: url + "&sslaccept=strict", NCI_DATABASE_TLS_MODE: "required" }).searchParams.get("sslaccept"), "strict");
  for (const mode of ["verify-ca", "verify-identity"]) {
    assert.equal(parse({ DATABASE_URL: url + "&sslaccept=accept_invalid_certs", NCI_DATABASE_TLS_MODE: mode }).searchParams.get("sslaccept"), "strict");
  }
});

test("discrete provider credentials are safely encoded, loopback URL is not used", () => {
  const result = prepareDatabaseUrl({
    DATABASE_URL: "mysql://fixture:fixture@localhost/fixture",
    DB_HOST: "db.example", DB_PORT: "3307", DB_NAME: "db name",
    DB_USER: "user@host", DB_PASSWORD: "secret/?&",
    NCI_DATABASE_TLS_MODE: "required"
  });
  assert.equal(result.source, "discrete");
  const u = new URL(result.databaseUrl);
  assert.equal(u.host, "db.example:3307");
  assert.equal(decodeURIComponent(u.username), "user@host");
  assert.equal(decodeURIComponent(u.password), "secret/?&");
  assert.equal(decodeURIComponent(u.pathname), "/db name");
  assert.equal(u.searchParams.get("sslaccept"), "accept_invalid_certs");
});

test("invalid or contradictory URLs fail closed without echoing their contents", () => {
  for (const raw of ["not-a-url-password", "postgres://x:y@db.example/db", url + "&sslaccept=unknown", url + "&sslaccept=strict&sslaccept=accept_invalid_certs"]) {
    assert.throws(() => prepareDatabaseUrl({ DATABASE_URL: raw, NCI_DATABASE_TLS_MODE: "required" }), (e) => !e.message.includes(raw));
  }
});

test("actual TLS session check requires the Ssl_cipher status and no empty results or errors", async () => {
  const env = { NCI_DATABASE_TLS_MODE: "required" };
  const query = (rows) => ({ $queryRawUnsafe: async (q) => {
    assert.equal(q, "SHOW SESSION STATUS LIKE 'Ssl_cipher'");
    return rows;
  } });
  assert.equal(await requireEncryptedDatabaseSession(query([{Variable_name: "Ssl_cipher", Value: "TLS_AES_256_GCM_SHA384"}]), env), true);
  for (const rows of [[], [{Variable_name: "Ssl_cipher", Value: ""}], [{Variable_name: "Ssl_cipher", Value: " "}], [{Variable_name: "x", Value: "nonempty"}]]) {
    await assert.rejects(requireEncryptedDatabaseSession(query(rows), env), /not encrypted/);
  }
  await assert.rejects(requireEncryptedDatabaseSession({ $queryRawUnsafe: async () => { throw new Error("secret-placeholder"); } }, env), /Unable to verify TLS/);
});
