import { join } from "node:path";
import { openLotteryEvidenceCaptureQuiescenceHost } from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";

/** Test-only host composition for the durable attempt-ledger adapter. */
export function openLotteryEvidenceCaptureAttemptLedgerTestHost(
  directory: string,
) {
  return openLotteryEvidenceCaptureQuiescenceHost({
    databasePath: join(directory, "quiescence.sqlite"),
  });
}
