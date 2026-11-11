import { timingSafeEqual } from "node:crypto";
import { createInterface } from "node:readline";
import { pathToFileURL } from "node:url";
import { FileFounderCredentialStore } from "./FileFounderCredentialStore.js";
import { hashFounderSecret } from "./FounderSecretVerifier.js";
import {
  resolveFounderCredentialFilePath,
  validateFounderProvisioningMetadata,
} from "./FounderProvisioningPolicy.js";

function readLine(question: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const terminal = createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    terminal.question(question, (answer) => {
      terminal.close();
      resolve(answer);
    });
    terminal.on("error", reject);
  });
}

/**
 * Reads a secret directly from a TTY in raw mode. Input bytes are never echoed
 * and the secret is never accepted from argv or environment variables.
 */
export function readHiddenSecret(prompt: string): Promise<string> {
  if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== "function") {
    return Promise.reject(
      new Error("Founder provisioning requires an interactive TTY"),
    );
  }

  return new Promise((resolve, reject) => {
    const input = process.stdin;
    const wasRaw = input.isRaw;
    const bytes: number[] = [];
    let settled = false;

    const restore = () => {
      input.off("data", onData);
      input.off("error", onError);
      if (input.isRaw !== wasRaw) input.setRawMode(wasRaw);
      input.pause();
    };

    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      restore();
      process.stderr.write("\n");

      if (error) {
        bytes.fill(0);
        reject(error);
        return;
      }

      const buffer = Buffer.from(bytes);
      bytes.fill(0);

      try {
        const secret = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
        buffer.fill(0);
        resolve(secret);
      } catch {
        buffer.fill(0);
        reject(new Error("Secret input must be valid UTF-8"));
      }
    };

    const onError = (error: Error) => finish(error);

    const onData = (chunk: Buffer | string) => {
      const incoming = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);

      for (const byte of incoming) {
        if (byte === 0x03) {
          finish(new Error("Provisioning cancelled"));
          return;
        }

        if (byte === 0x0d || byte === 0x0a) {
          finish();
          return;
        }

        if (byte === 0x08 || byte === 0x7f) {
          if (bytes.length > 0) {
            let index = bytes.length - 1;
            while (index > 0 && (bytes[index] & 0xc0) === 0x80) {
              index--;
            }
            bytes.splice(index);
          }
          continue;
        }

        if (byte < 0x20 || byte === 0x7f) continue;

        if (bytes.length >= 1024) {
          finish(new Error("Founder secret exceeds 1024 UTF-8 bytes"));
          return;
        }

        bytes.push(byte);
      }
    };

    process.stderr.write(prompt);
    input.setRawMode(true);
    input.resume();
    input.on("data", onData);
    input.once("error", onError);
  });
}

function equalSecretBytes(left: string, right: string): boolean {
  const a = Buffer.from(left, "utf8");
  const b = Buffer.from(right, "utf8");

  const equal = a.length === b.length && a.length > 0 && timingSafeEqual(a, b);

  a.fill(0);
  b.fill(0);

  return equal;
}

async function provisionFounderCredential(
  filePath: string,
  founderId: string,
  deviceFingerprint: string,
): Promise<void> {
  // JavaScript strings cannot be reliably zeroized. Keep both values scoped
  // to this operation and never log, serialize, or return them.
  const secret = await readHiddenSecret("New Founder secret (input hidden): ");
  const confirmation = await readHiddenSecret(
    "Confirm Founder secret (input hidden): ",
  );

  if (!equalSecretBytes(secret, confirmation)) {
    throw new Error("Founder secret confirmation does not match");
  }

  const verifier = await hashFounderSecret(secret);
  const store = new FileFounderCredentialStore({ filePath });

  await store.provision({
    schemaVersion: 1,
    founderId,
    verifier,
    deviceFingerprint,
    createdAt: Date.now(),
  });

  const persisted = await store.load();

  if (!persisted || persisted.founderId !== founderId) {
    throw new Error(
      "Provisioned credential could not be reloaded and verified",
    );
  }
}

export async function runFounderProvisioning(): Promise<void> {
  if (process.argv.length > 2) {
    throw new Error(
      "This command accepts no arguments; secrets and provisioning metadata must be entered interactively",
    );
  }

  const filePath = resolveFounderCredentialFilePath(
    process.env.MYSTICOS_FOUNDER_CREDENTIAL_FILE,
  );

  const founderId = await readLine("Founder ID: ");
  const deviceFingerprint = await readLine("Device fingerprint: ");

  const metadata = validateFounderProvisioningMetadata({
    founderId,
    deviceFingerprint,
  });

  await provisionFounderCredential(
    filePath,
    metadata.founderId,
    metadata.deviceFingerprint,
  );

  process.stdout.write(
    `Founder credential provisioned once for ${metadata.founderId}. No login session or recovery capability was issued.\n`,
  );
}

const invokedPath = process.argv[1];

if (invokedPath && import.meta.url === pathToFileURL(invokedPath).href) {
  runFounderProvisioning().catch((error: unknown) => {
    const message =
      error instanceof Error ? error.message : "Unknown provisioning failure";

    process.stderr.write(`Founder provisioning failed: ${message}\n`);
    process.exitCode = 1;
  });
}
