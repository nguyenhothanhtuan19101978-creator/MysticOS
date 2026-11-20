import { describe, expect, it, vi } from "vitest";
import {
  readPullPage,
  type PullD1Database,
  type PullPreparedStatement,
} from "./pullPersistence";

describe("Pull persistence failure handling", () => {
  it("fails closed when the D1 change query reports failure", async () => {
    const all = vi.fn(async () => ({ success: false, results: [] }));
    const first = vi.fn(async <T>() => ({ ok: 1 }) as T);
    const run = vi.fn(async () => ({ success: true, meta: { changes: 0 } }));

    const db: PullD1Database = {
      prepare(_query: string): PullPreparedStatement {
        return {
          bind(..._values: unknown[]) {
            return {
              bind: () => this,
              first,
              all,
              run,
            };
          },
          first,
          all,
          run,
        };
      },
    };

    await expect(readPullPage(db, undefined, 50, {
      workspaceId: "123e4567-e89b-42d3-a456-426614174010",
      deviceId: "123e4567-e89b-42d3-a456-426614174000",
      now: "2026-11-20T00:00:00.000Z",
      pilotMode: "synthetic",
    })).rejects.toThrow("Unable to read Pull changes from D1.");

    expect(all).toHaveBeenCalledTimes(1);
    // No cursor write is attempted after a failed change-log read.
    expect(run).not.toHaveBeenCalled();
  });
});
