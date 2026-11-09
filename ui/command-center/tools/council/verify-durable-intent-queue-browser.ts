import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";
import { createServer } from "vite";
import { randomUUID } from "node:crypto";

const HOST = "127.0.0.1";
type BrowserIntent = {
  intentId: string;
  requester: string;
  objective: string;
  question: string;
  checkpoint: string;
};

type BrowserClaim = {
  intent: BrowserIntent;
  ownerId: string;
  claimToken: string;
  fencingGeneration: number;
};

type BrowserQueue = {
  publish(intent: BrowserIntent): Promise<boolean>;
  claimNext(ownerId: string, leaseMs: number): Promise<BrowserClaim | null>;
  acknowledge(claim: BrowserClaim): Promise<boolean>;
  saveCheckpointIfClaimCurrent(claim: BrowserClaim, serialized: string): Promise<boolean>;
  loadCheckpoint(): Promise<string | null>;
  close(): void;
};

type VerificationWindow = Window & {
  __councilQueue?: BrowserQueue;
  __councilClock?: { set(value: number): void };
};

const databaseName = `mysticos-council-work-verification-${randomUUID()}`;
const modulePath = "/src/core/council/work/IndexedDbCouncilWorkIntentQueue.ts";
const raceIntentId = `browser-claim-race-${databaseName}`;
const persistenceIntentId = `browser-process-restart-${databaseName}`;

async function main(): Promise<void> {
  const server = await createServer({
    configFile: "vite.config.ts",
    logLevel: "error",
    server: { host: HOST, port: 0, strictPort: false, hmr: false },
  });
  const profileDir = await mkdtemp(join(tmpdir(), "mysticos-council-work-profile-"));
  let context: Awaited<ReturnType<typeof chromium.launchPersistentContext>> | undefined;

  try {
    await server.listen();
    const address = server.httpServer?.address();
    if (!address || typeof address === "string") {
      throw new Error("Vite did not expose a TCP address for the browser verification server");
    }

    const baseUrl = `http://${HOST}:${address.port}`;
    context = await chromium.launchPersistentContext(profileDir, { headless: true });
    const pageA = await context.newPage();
    const pageB = await context.newPage();

    await Promise.all([pageA.goto(baseUrl), pageB.goto(baseUrl)]);

    const setup = async (page: typeof pageA, owner: string) =>
      page.evaluate(`(async () => {
        const { IndexedDbCouncilWorkIntentQueue } = await import(${JSON.stringify(modulePath)});
        let clock = 1000;
        let tokenSequence = 0;
        const ownerId = ${JSON.stringify(owner)};
        const dbName = ${JSON.stringify(databaseName)};
        const queue = new IndexedDbCouncilWorkIntentQueue({
          databaseName: dbName,
          channelName: dbName + ":verification",
          now: () => clock,
          createToken: () => ownerId + "-token-" + (++tokenSequence),
        });
        window.__councilQueue = queue;
        window.__councilClock = { set: (value) => { clock = value; } };
        return { ready: true };
      })()`);

    await setup(pageA, "tab-a");
    await setup(pageB, "tab-b");

    const initialSize = await pageA.evaluate("window.__councilQueue.size()");
    const publishResult = await pageA.evaluate(`window.__councilQueue.publish({
      intentId: ${JSON.stringify(raceIntentId)},
      requester: "BROWSER-VERIFICATION",
      objective: "Verify cross-tab claim ownership",
      question: "Can two tabs claim the same intent?",
      checkpoint: "BROWSER-CLAIM-RACE",
    })`);
    if (!publishResult) {
      const sizeAfterPublish = await pageA.evaluate("window.__councilQueue.size()");
      throw new Error(
        `Initial durable publish returned false; database=${databaseName}; initialSize=${initialSize}; sizeAfterPublish=${sizeAfterPublish}; intentId=${raceIntentId}`,
      );
    }

    const [claimA, claimB] = await Promise.all([
      pageA.evaluate("window.__councilQueue.claimNext('tab-a', 100)"),
      pageB.evaluate("window.__councilQueue.claimNext('tab-b', 100)"),
    ]);
    const liveClaims = [claimA, claimB].filter(Boolean);
    if (liveClaims.length !== 1) {
      throw new Error(`Cross-tab race expected exactly one live claim; received ${liveClaims.length}`);
    }

    await Promise.all([
      pageA.evaluate("window.__councilClock.set(1101)"),
      pageB.evaluate("window.__councilClock.set(1101)"),
    ]);
    const reclaimPage = claimA ? pageB : pageA;
    const staleClaim = (claimA ?? claimB) as BrowserClaim;
    const reclaimed = await reclaimPage.evaluate("window.__councilQueue.claimNext('recovery-tab', 100)");
    if (!reclaimed) throw new Error("Expired lease was not reclaimable");

    const staleAck = await (claimA ? pageA : pageB).evaluate(
      `window.__councilQueue.acknowledge(${JSON.stringify(staleClaim)})`,
    );
    if (staleAck !== false) throw new Error("Expired owner was able to acknowledge a reclaimed intent");

    const staleCheckpointWrite = await (claimA ? pageA : pageB).evaluate(
      `window.__councilQueue.saveCheckpointIfClaimCurrent(${JSON.stringify(staleClaim)}, "stale-worker-checkpoint")`,
    );
    if (staleCheckpointWrite !== false) {
      throw new Error("Expired owner was able to overwrite the checkpoint after reclaim");
    }

    const freshCheckpointWrite = await reclaimPage.evaluate(
      `window.__councilQueue.saveCheckpointIfClaimCurrent(${JSON.stringify(reclaimed)}, "fresh-worker-checkpoint")`,
    );
    if (freshCheckpointWrite !== true) {
      throw new Error("Current owner could not persist its fenced checkpoint");
    }
    const checkpointValue = await reclaimPage.evaluate("window.__councilQueue.loadCheckpoint()");
    if (checkpointValue !== "fresh-worker-checkpoint") {
      throw new Error(`Fenced checkpoint value mismatch: ${checkpointValue}`);
    }

    const freshAck = await reclaimPage.evaluate(
      `window.__councilQueue.acknowledge(${JSON.stringify(reclaimed)})`,
    );
    if (freshAck !== true) throw new Error("Current owner could not acknowledge its claim");

    await pageA.evaluate(`(async () => {
      const queue = window.__councilQueue;
      const published = await queue.publish({
        intentId: ${JSON.stringify(persistenceIntentId)},
        requester: "BROWSER-VERIFICATION",
        objective: "Verify durable intent survives browser process restart",
        question: "Does IndexedDB retain pending work after the browser process exits?",
        checkpoint: "BROWSER-PROCESS-RESTART",
      });
      if (!published) throw new Error("Could not publish process-restart persistence intent");
      queue.close();
    })()`);
    await pageB.evaluate("window.__councilQueue.close()");

    // Closing a persistent context exits its Chromium process. Reopening the
    // same user-data directory verifies storage across a real process boundary,
    // not merely a page reload or a new incognito context.
    await context.close();
    context = undefined;

    context = await chromium.launchPersistentContext(profileDir, { headless: true });
    const restartedPage = await context.newPage();
    await restartedPage.goto(baseUrl);
    const persistence = await restartedPage.evaluate(`(async () => {
      const { IndexedDbCouncilWorkIntentQueue } = await import(${JSON.stringify(modulePath)});
      const queue = new IndexedDbCouncilWorkIntentQueue({
        databaseName: ${JSON.stringify(databaseName)},
        channelName: ${JSON.stringify(databaseName + ":verification")},
        createToken: function restartVerificationToken() { return "restart-verification-token"; },
      });
      const size = await queue.size();
      const claim = await queue.claimNext("restarted-browser-process", 1000);
      const acknowledged = claim ? await queue.acknowledge(claim) : false;
      queue.close();
      return { size, intentId: claim ? claim.intent.intentId : null, acknowledged };
    })()`);

    if (persistence.size !== 1 ||
        persistence.intentId !== persistenceIntentId ||
        persistence.acknowledged !== true) {
      throw new Error(`Browser process restart persistence verification failed: ${JSON.stringify(persistence)}`);
    }

    console.log("DURABLE_QUEUE_BROWSER_VERIFICATION=PASS");
    console.log("Cross-tab claim race: exactly one owner");
    console.log("Expired lease: reclaimed; stale owner fenced");
    console.log("Checkpoint write: stale generation rejected atomically; current generation persisted");
    console.log("Browser process restart: pending intent persisted and acknowledged");
    console.log("Restart used the same Chromium persistent profile");
    console.log(`Database: ${databaseName}`);
  } finally {
    if (context) await context.close();
    await server.close();
    await rm(profileDir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error("DURABLE_QUEUE_BROWSER_VERIFICATION=FAIL");
  console.error(error);
  process.exitCode = 1;
});
