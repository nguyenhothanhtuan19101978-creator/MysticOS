import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { win32 as pathWin32 } from "node:path";

type SqlitePathKind = "directory" | "file";
type CommandRunner = (executable: string, args: string[]) => string;

interface WindowsAclOptions {
  platform?: NodeJS.Platform;
  exists?: (path: string) => boolean;
  run?: CommandRunner;
  systemRoot?: string;
}

/**
 * Replaces inherited and pre-existing ACL entries with a small explicit allow-list.
 * The current process identity must be able to administer the target ACL; otherwise
 * startup fails rather than silently running with an unverified storage boundary.
 */
export function restrictWindowsSqliteAcl(
  targetPath: string,
  kind: SqlitePathKind,
  options: WindowsAclOptions = {},
): void {
  const platform = options.platform ?? process.platform;
  if (platform !== "win32") return;

  const exists = options.exists ?? existsSync;
  if (!exists(targetPath)) {
    throw new Error(`Cannot secure missing SQLite ${kind}: ${targetPath}`);
  }

  const systemRoot = options.systemRoot ?? process.env.SystemRoot ?? "C:\\Windows";
  const run = options.run ?? ((executable: string, args: string[]) =>
    execFileSync(executable, args, { encoding: "utf8", windowsHide: true }));

  const identityOutput = run(pathWin32.join(systemRoot, "System32", "whoami.exe"), [
    "/user", "/fo", "csv", "/nh",
  ]);
  const identityMatch = identityOutput.match(/"(S-\d+(?:-\d+)+)"/);
  if (!identityMatch) {
    throw new Error("Unable to determine the Windows service identity SID");
  }

  const rights = kind === "directory" ? "(OI)(CI)F" : "F";
  const icacls = pathWin32.join(systemRoot, "System32", "icacls.exe");

  // Reset removes stale explicit ACEs; disabling inheritance prevents broad
  // parent-folder grants from reappearing. Only the service identity, SYSTEM,
  // and local Administrators retain full control.
  run(icacls, [targetPath, "/reset"]);
  run(icacls, [targetPath, "/inheritance:r"]);
  run(icacls, [
    targetPath,
    "/grant:r",
    `*${identityMatch[1]}:${rights}`,
    `*S-1-5-18:${rights}`,
    `*S-1-5-32-544:${rights}`,
  ]);
}
