import { backfillXSMBArchivesOnly } from "./xsmb-live-collector.js";

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  let days = 30;
  if (args.length === 2 && args[0] === "--days") {
    days = Number(args[1]);
  } else if (args.length !== 0) {
    throw new Error("Usage: xsmb-archive-history-backfill.ts [--days 10..90]");
  }
  if (!Number.isSafeInteger(days) || days < 10 || days > 90) {
    throw new Error("--days must be an integer from 10 to 90.");
  }

  const { report, reportPath } = await backfillXSMBArchivesOnly({ days });
  process.stdout.write(
    `XSMB_ARCHIVE_ONLY_BACKFILL=${report.conflicts.length || report.unavailable.length || report.errors.length ? "PARTIAL" : "PASS"}\n`,
  );
  process.stdout.write(
    `REQUESTED=${report.requestedDates.length};CREATED=${report.created.length};UNCHANGED=${report.unchanged.length};CONFLICTS=${report.conflicts.length};UNAVAILABLE=${report.unavailable.length};ERRORS=${report.errors.length}\n`,
  );
  process.stdout.write(`REPORT=${reportPath}\n`);
  if (
    report.conflicts.length ||
    report.unavailable.length ||
    report.errors.length
  ) {
    process.exitCode = 1;
  }
}

await main();
