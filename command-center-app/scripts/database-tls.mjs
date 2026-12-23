// The provider-managed connection may supply DATABASE_URL as well as DB_*.
// Preserve the selected host, credentials, database and query options. Never
// expose credentials in logs or silently weaken a valid stricter setting.
const tlsModes = new Set(["required", "verify-ca", "verify-identity"]);

export function databaseTlsMode(env) {
  return (env.NCI_DATABASE_TLS_MODE ?? "").trim().toLowerCase();
}

function isLoopback(hostname) {
  return ["localhost", "127.0.0.1", "::1", "[::1]"].includes(hostname.toLowerCase());
}

export function prepareDatabaseUrl(env) {
  const raw = env.DATABASE_URL?.trim();
  const mode = databaseTlsMode(env);
  let url;
  let source = "existing";
  if (raw) {
    try { url = new URL(raw); }
    catch { throw new Error("DATABASE_URL is not a valid MySQL connection URL"); }
    if (url.protocol !== "mysql:") throw new Error("DATABASE_URL must use MySQL");
    if (isLoopback(url.hostname)) url = undefined;
  }
  if (!url) {
    const host = env.DB_HOST?.trim();
    const port = env.DB_PORT?.trim() || "3306";
    const database = env.DB_NAME?.trim();
    const user = env.DB_USER?.trim();
    if (!host || !database || !user || isLoopback(host)) {
      throw new Error("Cannot prepare the persistent database from DB_* configuration");
    }
    try {
      url = new URL(`mysql://${encodeURIComponent(user)}:${encodeURIComponent(env.DB_PASSWORD ?? "")}@${host}:${port}/${encodeURIComponent(database)}`);
    } catch { throw new Error("DB_* configuration cannot produce a valid MySQL URL"); }
    source = "discrete";
  }
  if (tlsModes.has(mode)) {
    const existing = url.searchParams.getAll("sslaccept");
    if (existing.length > 1) throw new Error("DATABASE_URL has conflicting TLS settings");
    const sslaccept = existing[0];
    if (sslaccept !== undefined && !["strict", "accept_invalid_certs"].includes(sslaccept)) {
      throw new Error("DATABASE_URL contains an unsupported TLS setting");
    }
    // Cert-authenticated modes must remain strict; required mode follows the
    // existing release policy, but never replaces an existing strict value.
    if (mode !== "required" || sslaccept === "strict") {
      url.searchParams.set("sslaccept", "strict");
    } else if (!sslaccept) {
      url.searchParams.set("sslaccept", "accept_invalid_certs");
    }
  }
  return { databaseUrl: url.toString(), source };
}

// GoDaddy advises checking Ssl_cipher on the actual MySQL session. A URL
// parameter alone does not prove encryption. Apply before any schema reads.
export async function requireEncryptedDatabaseSession(prisma, env) {
  const mode = databaseTlsMode(env);
  if (!tlsModes.has(mode)) return false;
  let rows;
  try {
    rows = await prisma.$queryRawUnsafe("SHOW SESSION STATUS LIKE 'Ssl_cipher'");
  } catch {
    throw new Error("Unable to verify TLS on the MySQL session");
  }
  const status = Array.isArray(rows) && rows.find((row) =>
    String(row.Variable_name ?? "").toLowerCase() === "ssl_cipher"
  );
  if (!status || typeof status.Value !== "string" || !status.Value.trim()) {
    throw new Error("The MySQL session is not encrypted; refusing database access");
  }
  return true;
}
