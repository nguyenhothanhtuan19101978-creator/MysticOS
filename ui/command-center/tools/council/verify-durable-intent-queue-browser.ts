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
};

type BrowserQueue = {
  publish(intent: BrowserIntent): Promise<boolean>;
  claimNext(ownerId: string, leaseMs: number): Promise<BrowserClaim | null>;
  acknowledge(claim: BrowserClaim): Promise<boolean>;
  close(): void;
};

type VerificationWindow = Window & {
  __councilQueue?: BrowserQueue;
  __councilClock?: { set(value: number): void };
};

const databaseName = `mysticos-council-work-verification-${randomUUID()}`;
const modulePath = "/src/core/council/work/IndexedDbCouncilWorkIntentQueue.ts";
const raceIntentId = `browser-claim-race-${databaseName}`;
const persistenceIntentId = `browser-restart-persistence-${databaseName}`;

async function main(): Promise<void> {
  const server = await createServer({
    configFile: "vite.config.ts",
    logLevel: "error",
    server: { host: HOST, port: 0, strictPort: false, hmr: false },
  });
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;

  try {
    await server.listen();
    const address = server.httpServer?.address();
    if (!address || typeof address === "string") {
      throw new Error("Vite did not expose a TCP address for the browser verification server");
    }

    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const pageA = await context.newPage();
    const pageB = await context.newPage();
    const baseUrl = `http://${HOST}:${address.port}`;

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

    const freshAck = await reclaimPage.evaluate(
      `window.__councilQueue.acknowledge(${JSON.stringify(reclaimed)})`,
    );
    if (freshAck !== true) throw new Error("Current owner could not acknowledge its claim");

    await pageA.evaluate(`(async () => {
      const queue = window.__councilQueue;
      await queue.publish({
        intentId: ${JSON.stringify(persistenceIntentId)},
        requester: "BROWSER-VERIFICATION",
        objective: "Verify durable intent survives page reload",
        question: "Does IndexedDB retain pending work after reload?",
        checkpoint: "BROWSER-RESTART-PERSISTENCE",
      });
      queue.close();
    })()`);
    await pageB.evaluate("window.__councilQueue.close()");

    await pageA.reload();
    const persistence = await pageA.evaluate(`(async () => {
      const { IndexedDbCouncilWorkIntentQueue } = await import(${JSON.stringify(modulePath)});
      const queue = new IndexedDbCouncilWorkIntentQueue({
        databaseName: ${JSON.stringify(databaseName)},
        channelName: ${JSON.stringify(databaseName + ":verification")},
        createToken: function restartVerificationToken() { return "restart-verification-token"; },
      });
      const size = await queue.size();
      const claim = await queue.claimNext("restarted-tab", 1000);
      const acknowledged = claim ? await queue.acknowledge(claim) : false;
      queue.close();
      return { size, intentId: claim ? claim.intent.intentId : null, acknowledged };
    })()`);

    if (persistence.size !== 1 ||
        persistence.intentId !== persistenceIntentId ||
        persistence.acknowledged !== true) {
      throw new Error(`Reload persistence verification failed: ${JSON.stringify(persistence)}`);
    }

    console.log("DURABLE_QUEUE_BROWSER_VERIFICATION=PASS");
    console.log("Cross-tab claim race: exactly one owner");
    console.log("Expired lease: reclaimed; stale owner fenced");
    console.log("Page reload: pending intent persisted and acknowledged");
    console.log(`Database: ${databaseName}`);
    await context.close();
  } finally {
    await browser?.close();
    await server.close();
  }
}

main().catch((error) => {
  console.error("DURABLE_QUEUE_BROWSER_VERIFICATION=FAIL");
  console.error(error);
  process.exitCode = 1;
});
