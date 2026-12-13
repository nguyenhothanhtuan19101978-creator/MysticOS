import { openSync, readSync, closeSync } from "node:fs";
import type { DatabaseSync } from "node:sqlite";

export interface LotteryEvidenceCaptureSqliteTableContract {
  readonly name: string;
  readonly required: boolean;
  readonly columns: Readonly<
    Record<string, "INTEGER" | "TEXT" | "BLOB" | "REAL">
  >;
}

/**
 * Reject an already-present file unless it has a complete SQLite database header.
 * An absent path remains eligible for normal SQLite creation.
 */
export function assertLotteryEvidenceCaptureSqliteFileHeader(
  databasePath: string,
): void {
  let descriptor: number;
  try {
    descriptor = openSync(databasePath, "r");
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as NodeJS.ErrnoException).code === "ENOENT"
    )
      return;
    throw error;
  }
  try {
    const bytes = Buffer.alloc(16);
    const read = readSync(descriptor, bytes, 0, bytes.byteLength, 0);
    const header = Buffer.from("SQLite format 3\0", "binary");
    if (read !== 16 || !bytes.equals(header)) {
      throw new Error(
        "Existing evidence SQLite database is empty or has an invalid SQLite header",
      );
    }
  } finally {
    closeSync(descriptor);
  }
}

/**
 * Validate existing application tables before any bootstrap PRAGMA or DDL.
 * A truly empty SQLite database may be initialized; unrelated or incompatible
 * existing schemas are preserved and rejected. Optional tables support explicit
 * legacy migrations (currently the audit hash-chain table).
 */
export function assertLotteryEvidenceCaptureSqliteSchema(
  database: DatabaseSync,
  adapterName: string,
  contracts: readonly LotteryEvidenceCaptureSqliteTableContract[],
): void {
  const existingTables = database
    .prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'",
    )
    .all() as Array<{ name: string }>;
  if (existingTables.length === 0) return;

  const existingNames = new Set(existingTables.map((table) => table.name));
  for (const contract of contracts) {
    if (!existingNames.has(contract.name)) {
      if (contract.required) {
        throw new Error(
          adapterName +
            " found an incompatible existing SQLite schema: missing table " +
            contract.name,
        );
      }
      continue;
    }
    const columns = database
      .prepare('PRAGMA table_info("' + contract.name + '")')
      .all() as Array<{ name: string; type: string }>;
    const actual = new Map(
      columns.map((column) => [column.name, column.type.toUpperCase()]),
    );
    for (const [name, type] of Object.entries(contract.columns)) {
      if (actual.get(name) !== type) {
        throw new Error(
          adapterName +
            " found an incompatible existing SQLite schema: " +
            contract.name +
            "." +
            name +
            " must be " +
            type,
        );
      }
    }
  }
}
