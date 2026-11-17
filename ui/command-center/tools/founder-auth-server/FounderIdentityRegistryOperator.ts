import { chmodSync, existsSync, lstatSync, mkdirSync } from "node:fs";
import { createInterface } from "node:readline";
import { dirname, isAbsolute } from "node:path";
import { userInfo } from "node:os";
import { SqliteFounderIdentityRegistry } from "./SqliteFounderIdentityRegistry.js";

export function readOperatorInput(prompt: string): Promise<string> {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    return Promise.reject(new Error("Founder identity registry changes require an interactive local TTY"));
  }
  return new Promise((resolve, reject) => {
    const terminal = createInterface({ input: process.stdin, output: process.stdout });
    terminal.question(prompt, answer => {
      terminal.close();
      resolve(answer);
    });
    terminal.once("error", reject);
  });
}

export function getLocalOperatorId(): string {
  const username = userInfo().username;
  if (
    typeof username !== "string" ||
    username.length === 0 ||
    username.length > 128 ||
    username.trim() !== username ||
    /[\\u0000-\\u001f\\u007f]/.test(username)
  ) {
    throw new Error("The current operating-system account could not be identified safely");
  }
  return username;
}

export function openOperatorIdentityRegistry(): SqliteFounderIdentityRegistry {
  const databasePath = process.env.MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH;
  if (typeof databasePath !== "string" || !isAbsolute(databasePath)) {
    throw new Error(
      "Set MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH to an absolute path in a private directory",
    );
  }

  mkdirSync(dirname(databasePath), { recursive: true, mode: 0o700 });
  const directory = lstatSync(dirname(databasePath));
  if (!directory.isDirectory() || directory.isSymbolicLink()) {
    throw new Error("Founder identity registry directory must be a real directory");
  }
  if (process.platform !== "win32" && (directory.mode & 0o077) !== 0) {
    throw new Error("Founder identity registry directory permissions must be private (0700)");
  }
  if (existsSync(databasePath)) {
    const file = lstatSync(databasePath);
    if (!file.isFile() || file.isSymbolicLink()) {
      throw new Error("Founder identity registry path must be a regular file");
    }
    if (process.platform !== "win32" && (file.mode & 0o077) !== 0) {
      throw new Error("Founder identity registry file permissions must be private (0600)");
    }
  }

  const previousUmask = process.umask(0o077);
  try {
    const registry = new SqliteFounderIdentityRegistry(databasePath);
    if (process.platform !== "win32") chmodSync(databasePath, 0o600);
    return registry;
  } finally {
    process.umask(previousUmask);
  }
}
