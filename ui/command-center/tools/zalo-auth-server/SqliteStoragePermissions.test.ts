import { describe, expect, it, vi } from "vitest";
import { restrictWindowsSqliteAcl } from "./SqliteStoragePermissions.js";

describe("restrictWindowsSqliteAcl", () => {
  it("does not invoke Windows ACL tools on non-Windows platforms", () => {
    const run = vi.fn(() => "");
    restrictWindowsSqliteAcl("/tmp/auth.sqlite", "file", {
      platform: "linux",
      run,
    });
    expect(run).not.toHaveBeenCalled();
  });

  it("replaces inherited and stale ACLs with the service, SYSTEM, and Administrators", () => {
    const run = vi.fn((executable: string, _args: string[]) => {
      void _args;
      if (executable.endsWith("whoami.exe")) {
        return '"MYSTICOS\\service","S-1-5-21-111-222-333-1001"';
      }
      return "";
    });

    restrictWindowsSqliteAcl("C:\\MysticOS Data\\auth.sqlite", "directory", {
      platform: "win32",
      exists: () => true,
      run,
      systemRoot: "C:\\Windows",
    });

    expect(run).toHaveBeenCalledTimes(4);
    expect(run.mock.calls[1]).toEqual([
      "C:\\Windows\\System32\\icacls.exe",
      ["C:\\MysticOS Data\\auth.sqlite", "/reset"],
    ]);
    expect(run.mock.calls[2]).toEqual([
      "C:\\Windows\\System32\\icacls.exe",
      ["C:\\MysticOS Data\\auth.sqlite", "/inheritance:r"],
    ]);
    expect(run.mock.calls[3]).toEqual([
      "C:\\Windows\\System32\\icacls.exe",
      [
        "C:\\MysticOS Data\\auth.sqlite",
        "/grant:r",
        "*S-1-5-21-111-222-333-1001:(OI)(CI)F",
        "*S-1-5-18:(OI)(CI)F",
        "*S-1-5-32-544:(OI)(CI)F",
      ],
    ]);
  });

  it("uses file-only grants for the database and fails closed when ACL tools cannot identify the service", () => {
    const run = vi.fn((executable: string, _args: string[]) => {
      void _args;
      return executable.endsWith("whoami.exe") ? "unparseable identity" : "";
    },
    );

    expect(() => restrictWindowsSqliteAcl("C:\\auth.sqlite", "file", {
      platform: "win32",
      exists: () => true,
      run,
      systemRoot: "C:\\Windows",
    })).toThrow("Unable to determine the Windows service identity SID");
    expect(run).toHaveBeenCalledTimes(1);
  });

  it("does not propagate database-file grants to child objects", () => {
    const run = vi.fn((executable: string, _args: string[]) => {
      void _args;
      return executable.endsWith("whoami.exe")
        ? '"MYSTICOS\\service","S-1-5-21-111-222-333-1001"'
        : "";
    });

    restrictWindowsSqliteAcl("C:\\MysticOS Data\\auth.sqlite", "file", {
      platform: "win32",
      exists: () => true,
      run,
      systemRoot: "C:\\Windows",
    });

    expect(run.mock.calls[3]?.[1]).toEqual([
      "C:\\MysticOS Data\\auth.sqlite",
      "/grant:r",
      "*S-1-5-21-111-222-333-1001:F",
      "*S-1-5-18:F",
      "*S-1-5-32-544:F",
    ]);
  });

  it("fails closed if the target does not exist", () => {
    const run = vi.fn(() => "");
    expect(() => restrictWindowsSqliteAcl("C:\\missing.sqlite", "file", {
      platform: "win32",
      exists: () => false,
      run,
    })).toThrow("Cannot secure missing SQLite file");
    expect(run).not.toHaveBeenCalled();
  });
});
