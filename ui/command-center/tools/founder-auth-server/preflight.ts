import { createHash } from "node:crypto";
import { existsSync, lstatSync } from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { FileFounderCredentialStore } from "./FileFounderCredentialStore.js";
import {
  parseFounderAuthAllowedOrigins,
  parseFounderAuthPort,
  parseFounderAuthTrustedProxyAddresses,
} from "./FounderAuthenticationHostPolicy.js";

interface CheckResult {
  readonly name: string;
  readonly status: "PASS" | "WARN" | "FAIL";
  readonly detail: string;
}

interface IdentityAuditRow {
  event_id: string;
  identity_id: string;
  event_type: "IDENTITY_PROVISIONED" | "IDENTITY_REVOKED";
  actor_id: string;
  reason: string;
  occurred_at_ms: number;
  previous_hash: string;
  event_hash: string;
}

const GENESIS_HASH = "0".repeat(64);
const REGISTRY_SCHEMA_VERSION = 1;
const NONCE_SCHEMA_VERSION = 1;
const SESSION_SCHEMA_VERSION = 1;

function auditEventHash(row: IdentityAuditRow): string {
  const canonical = JSON.stringify([
    row.event_id,
    row.identity_id,
    row.event_type,
    row.actor_id,
    row.reason,
    Number(row.occurred_at_ms),
    row.previous_hash,
  ]);
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

function add(
  results: CheckResult[],
  name: string,
  status: CheckResult["status"],
  detail: string,
): void {
  results.push({ name, status, detail });
}

function inspectPrivatePath(
  path: string,
  label: string,
  results: CheckResult[],
  allowMissingFile = false,
): boolean {
  if (!isAbsolute(path)) {
    add(results, label, "FAIL", "Path must be absolute.");
    return false;
  }
  try {
    const directory = lstatSync(dirname(path));
    if (!directory.isDirectory() || directory.isSymbolicLink()) {
      add(results, label, "FAIL", "Parent must be a real directory, not a symbolic link.");
      return false;
    }
    if (process.platform !== "win32" && (directory.mode & 0o077) !== 0) {
      add(results, label, "FAIL", "Parent directory permissions must be private (0700).");
      return false;
    }
    if (existsSync(path)) {
      const file = lstatSync(path);
      if (!file.isFile() || file.isSymbolicLink()) {
        add(results, label, "FAIL", "Database path must be a regular file, not a symbolic link.");
        return false;
      }
      if (process.platform !== "win32" && (file.mode & 0o077) !== 0) {
        add(results, label, "FAIL", "Database permissions must be private (0600).");
        return false;
      }
    } else if (allowMissingFile) {
      add(
        results,
        label,
        "WARN",
        process.platform === "win32"
          ? "Parent directory exists; verify its NTFS ACL. The service will create and initialize this database at startup."
          : "Parent directory has private permissions; the service will create and initialize this database at startup.",
      );
      return true;
    } else {
      add(results, label, "FAIL", "Database file does not exist; preflight will not create it.");
      return false;
    }
    if (process.platform === "win32") {
      add(results, label, "WARN", "Path is present and not a reparse-point symlink; NTFS ACLs require separate Windows inspection.");
    } else {
      add(results, label, "PASS", "Regular file and private parent/file mode verified.");
    }
    return true;
  } catch {
    add(results, label, "FAIL", "Path could not be inspected; verify existence and filesystem access.");
    return false;
  }
}

function inspectSqlite(
  path: string,
  label: string,
  expectedVersion: number,
  results: CheckResult[],
): DatabaseSync | null {
  let database: DatabaseSync | undefined;
  try {
    database = new DatabaseSync(path, { readOnly: true });
    const integrity = database.prepare("PRAGMA quick_check").all() as Array<{ quick_check: string }>;
    if (integrity.length !== 1 || integrity[0]?.quick_check !== "ok") {
      throw new Error("integrity");
    }
    const versionRow = database.prepare("PRAGMA user_version").get() as
      { user_version: number } | undefined;
    if (Number(versionRow?.user_version ?? -1) !== expectedVersion) {
      throw new Error("schema");
    }
    add(results, label, "PASS", "SQLite quick_check passed; expected schema version confirmed (read-only).");
    return database;
  } catch (error) {
    database?.close();
    add(
      results,
      label,
      "FAIL",
      error instanceof Error && error.message === "schema"
        ? "SQLite schema version is missing or unsupported."
        : "Database could not be opened read-only or failed SQLite integrity checks.",
    );
    return null;
  }
}

function inspectRegistryAudit(database: DatabaseSync, results: CheckResult[]): string | null {
  try {
    const rows = database.prepare(`
      SELECT event_id, identity_id, event_type, actor_id, reason,
             occurred_at_ms, previous_hash, event_hash
      FROM founder_identity_audit
      ORDER BY sequence ASC
    `).all() as unknown as IdentityAuditRow[];
    let previousHash = GENESIS_HASH;
    for (const row of rows) {
      if (
        row.previous_hash !== previousHash ||
        !/^[a-f0-9]{64}$/.test(row.event_hash) ||
        auditEventHash(row) !== row.event_hash
      ) {
        throw new Error("audit");
      }
      previousHash = row.event_hash;
    }
    add(results, "Founder identity audit chain", "PASS", `Verified ${rows.length} append-only audit event(s).`);
    return null;
  } catch {
    add(results, "Founder identity audit chain", "FAIL", "Audit schema is unavailable or the hash chain is invalid.");
    return "invalid";
  }
}

function validateStepUpKey(name: string, value: string | undefined, results: CheckResult[]): Buffer | null {
  if (!value || !/^[A-Za-z0-9_-]+$/.test(value)) {
    add(results, name, "FAIL", "Required canonical base64url key is missing or malformed.");
    return null;
  }
  const key = Buffer.from(value, "base64url");
  if (key.byteLength < 32 || key.toString("base64url") !== value) {
    key.fill(0);
    add(results, name, "FAIL", "Key must decode to at least 32 bytes of canonical base64url.");
    return null;
  }
  add(results, name, "PASS", "Canonical base64url key format and minimum length verified; value not displayed.");
  return key;
}

/**
 * Read-only preflight for the Founder Auth service. It never creates directories,
 * opens a writable SQLite connection, provisions identities, or starts a listener.
 */
export async function runFounderAuthPreflight(
  env: NodeJS.ProcessEnv = process.env,
): Promise<readonly CheckResult[]> {
  const results: CheckResult[] = [];
  let registry: DatabaseSync | null = null;
  let nonceDatabase: DatabaseSync | null = null;
  let sessionDatabase: DatabaseSync | null = null;
  let signingKey: Buffer | null = null;
  let serviceKey: Buffer | null = null;

  try {
    try {
      parseFounderAuthAllowedOrigins(env.MYSTICOS_FOUNDER_AUTH_ALLOWED_ORIGINS);
      add(results, "Founder allowed origins", "PASS", "Exact HTTPS origin list is valid.");
    } catch {
      add(results, "Founder allowed origins", "FAIL", "Set MYSTICOS_FOUNDER_AUTH_ALLOWED_ORIGINS to exact HTTPS origins.");
    }

    let trustedProxyAddresses: Set<string> | null = null;
    try {
      trustedProxyAddresses = parseFounderAuthTrustedProxyAddresses(
        env.MYSTICOS_FOUNDER_AUTH_TRUSTED_PROXY_ADDRESSES,
      );
      add(results, "Trusted proxy addresses", "PASS", "Normalized IP address list is valid.");
    } catch {
      add(results, "Trusted proxy addresses", "FAIL", "Set MYSTICOS_FOUNDER_AUTH_TRUSTED_PROXY_ADDRESSES to normalized IP literals.");
    }

    try {
      parseFounderAuthPort(env.MYSTICOS_FOUNDER_AUTH_PORT);
      add(results, "Founder listen port", "PASS", "Configured/default TCP port is valid.");
    } catch {
      add(results, "Founder listen port", "FAIL", "MYSTICOS_FOUNDER_AUTH_PORT must be a decimal TCP port from 1 to 65535.");
    }

    const credentialPath = env.MYSTICOS_FOUNDER_CREDENTIAL_FILE;
    let credential: Awaited<ReturnType<FileFounderCredentialStore["load"]>> = null;
    if (!credentialPath || !isAbsolute(credentialPath)) {
      add(results, "Founder credential file", "FAIL", "MYSTICOS_FOUNDER_CREDENTIAL_FILE must be an absolute path.");
    } else {
      try {
        credential = await new FileFounderCredentialStore({ filePath: credentialPath }).load();
        if (!credential) {
          add(results, "Founder credential file", "FAIL", "Credential file is missing; preflight will not provision one.");
        } else {
          add(results, "Founder credential file", "PASS", "Credential schema and supported verifier format are valid; contents withheld.");
          if (process.platform === "win32") {
            add(results, "Founder credential NTFS ACL", "WARN", "Application cannot verify NTFS ACLs; inspect the credential directory and file ACLs separately.");
          }
        }
      } catch {
        add(results, "Founder credential file", "FAIL", "Credential file could not be safely read or failed schema/permission checks.");
      }
    }

    const registryPath = env.MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH;
    let registryPathReady = false;
    if (!registryPath || !isAbsolute(registryPath)) {
      add(results, "Founder identity registry path", "FAIL", "MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH must be absolute.");
    } else {
      registryPathReady = inspectPrivatePath(registryPath, "Founder identity registry path", results);
      if (registryPathReady) {
        registry = inspectSqlite(registryPath, "Founder identity registry SQLite", REGISTRY_SCHEMA_VERSION, results);
        if (registry) {
          inspectRegistryAudit(registry, results);
          if (credential) {
            try {
              const identity = registry.prepare(`
                SELECT identity_type, status, verified, verification_source
                FROM founder_identity_registry WHERE identity_id = ?
              `).get(credential.founderId) as {
                identity_type: string; status: string; verified: number; verification_source: string;
              } | undefined;
              if (
                identity?.identity_type === "FOUNDER" &&
                identity.status === "ACTIVE" &&
                identity.verified === 1 &&
                identity.verification_source === "LOCAL_OPERATOR_ATTESTATION"
              ) {
                add(results, "Founder credential ↔ identity registry", "PASS", "Credential Founder ID resolves to an active, verified local Founder identity.");
              } else {
                add(results, "Founder credential ↔ identity registry", "FAIL", "Credential Founder ID has no matching active, verified Founder registry record.");
              }
            } catch {
              add(results, "Founder credential ↔ identity registry", "FAIL", "Registry identity record could not be checked.");
            }
          }
        }
      }
    }

    const sessionPath = env.MYSTICOS_FOUNDER_AUTH_SESSION_DB_PATH;
    if (!sessionPath || !isAbsolute(sessionPath)) {
      add(results, "Founder session database path", "FAIL", "MYSTICOS_FOUNDER_AUTH_SESSION_DB_PATH must be absolute.");
    } else if (inspectPrivatePath(sessionPath, "Founder session database path", results, true)) {
      if (existsSync(sessionPath)) {
        sessionDatabase = inspectSqlite(sessionPath, "Founder session SQLite", SESSION_SCHEMA_VERSION, results);
        if (sessionDatabase) {
          try {
            sessionDatabase.prepare("SELECT token_digest, founder_id, session_id, credential_binding, authenticated_at_ms, last_active_at_ms FROM founder_auth_sessions LIMIT 1").all();
            add(results, "Founder session schema", "PASS", "Required durable session table is readable.");
          } catch {
            add(results, "Founder session schema", "FAIL", "Required durable session table is missing or malformed.");
          }
        }
      } else {
        add(results, "Founder session schema", "WARN", "Database and schema will be initialized by Founder Auth on first startup.");
      }
    }

    const hasSigningKey = Boolean(env.MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY);
    const hasServiceKey = Boolean(env.MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY);
    const hasNoncePath = Boolean(env.MYSTICOS_FOUNDER_STEP_UP_NONCE_DB_PATH);
    const stepUpEnabled = hasSigningKey || hasServiceKey;
    if (!stepUpEnabled && !hasNoncePath) {
      add(results, "Founder service step-up", "WARN", "Step-up is not configured; this check does not enable it.");
    } else if (!stepUpEnabled) {
      add(results, "Founder service step-up", "FAIL", "Nonce database path is set without both step-up keys.");
    } else {
      signingKey = validateStepUpKey("Founder step-up signing key", env.MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY, results);
      serviceKey = validateStepUpKey("Founder step-up service key", env.MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY, results);
      if (signingKey && serviceKey) {
        if (signingKey.equals(serviceKey)) {
          add(results, "Founder step-up key separation", "FAIL", "Signing and service keys must be different values.");
        } else {
          add(results, "Founder step-up key separation", "PASS", "Signing and service keys are distinct.");
        }
      }
      if (!trustedProxyAddresses?.has("127.0.0.1")) {
        add(results, "Founder step-up local caller", "FAIL", "Trusted proxy list must include 127.0.0.1 for the local Zalo caller.");
      } else {
        add(results, "Founder step-up local caller", "PASS", "Loopback service caller is explicitly trusted.");
      }

      const noncePath = env.MYSTICOS_FOUNDER_STEP_UP_NONCE_DB_PATH;
      if (!noncePath || !isAbsolute(noncePath)) {
        add(results, "Founder service nonce database path", "FAIL", "MYSTICOS_FOUNDER_STEP_UP_NONCE_DB_PATH must be absolute.");
      } else if (inspectPrivatePath(noncePath, "Founder service nonce database path", results, true)) {
        if (existsSync(noncePath)) {
          nonceDatabase = inspectSqlite(noncePath, "Founder service nonce SQLite", NONCE_SCHEMA_VERSION, results);
          if (nonceDatabase) {
            try {
              nonceDatabase.prepare("SELECT nonce, expires_at_ms, consumed_at_ms FROM founder_step_up_service_nonces LIMIT 1").all();
              add(results, "Founder service nonce schema", "PASS", "Required nonce table is readable.");
            } catch {
              add(results, "Founder service nonce schema", "FAIL", "Required nonce table is missing or malformed.");
            }
          }
        } else {
          add(
            results,
            "Founder service nonce schema",
            "WARN",
            "Database and schema will be initialized by Founder Auth on first startup.",
          );
        }
      }
    }
  } finally {
    registry?.close();
    nonceDatabase?.close();
    sessionDatabase?.close();
    signingKey?.fill(0);
    serviceKey?.fill(0);
  }

  return results;
}

async function main(): Promise<void> {
  const results = await runFounderAuthPreflight();
  console.info("MysticOS Founder Auth read-only preflight");
  for (const result of results) {
    const marker = result.status === "PASS" ? "[PASS]" : result.status === "WARN" ? "[WARN]" : "[FAIL]";
    console.info(`${marker} ${result.name}: ${result.detail}`);
  }
  const failures = results.filter(result => result.status === "FAIL").length;
  const warnings = results.filter(result => result.status === "WARN").length;
  console.info(`Summary: ${results.length - failures - warnings} passed, ${warnings} warning(s), ${failures} failure(s).`);
  if (failures > 0) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url.startsWith("file:") && resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1])) {
  void main().catch(() => {
    console.error("Founder Auth preflight could not complete; no secrets or filesystem paths were emitted.");
    process.exitCode = 1;
  });
}
