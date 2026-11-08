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
      page.evaluate(async function setupInBrowser({ modulePath, databaseName, owner }) {
        const { IndexedDbCouncilWorkIntentQueue } = await import(modulePath);
        let clock = 1_000;
        let tokenSequence = 0;
        const queue = new IndexedDbCouncilWorkIntentQueue({
          databaseName,
          channelName: `${databaseName}:verification`,
          now: () => clock,
          createToken: () => `${owner}-token-${++tokenSequence}`,
        });
        (window as VerificationWindow).__councilQueue = queue;
        (window as VerificationWindow).__councilClock = {
          set: (value: number) => { clock = value; },
        };
        return { ready: true };
      }, { modulePath, databaseName, owner });

    await setup(pageA, "tab-a");
    await setup(pageB, "tab-b");

    const publishResult = await pageA.evaluate(async function publishRaceIntentInBrowser() {
      const queue = (window as VerificationWindow).__councilQueue!;
      return queue!.publish({
        intentId: "browser-claim-race",
        requester: "BROWSER-VERIFICATION",
        objective: "Verify cross-tab claim ownership",
        question: "Can two tabs claim the same intent?",
        checkpoint: "BROWSER-CLAIM-RACE",
      });
    });
    if (!publishResult) throw new Error("Initial durable publish unexpectedly reported a duplicate");

    const [claimA, claimB] = await Promise.all([
      pageA.evaluate(async function claimFromTabA() { return (window as VerificationWindow).__councilQueue!.claimNext("tab-a", 100); }),
      pageB.evaluate(async function claimFromTabB() { return (window as VerificationWindow).__councilQueue!.claimNext("tab-b", 100); }),
    ]);
    const liveClaims = [claimA, claimB].filter(Boolean);
    if (liveClaims.length !== 1) {
      throw new Error(`Cross-tab race expected exactly one live claim; received ${liveClaims.length}`);
    }

    await Promise.all([
      pageA.evaluate(function expireTabAClock() { (window as VerificationWindow).__councilClock!.set(1_101); }),
      pageB.evaluate(function expireTabBClock() { (window as VerificationWindow).__councilClock!.set(1_101); }),
    ]);
    const reclaimPage = claimA ? pageB : pageA;
    const staleClaim = (claimA ?? claimB) as BrowserClaim;
    const reclaimed = await reclaimPage.evaluate(async function reclaimExpiredIntent() {
      return (window as VerificationWindow).__councilQueue!.claimNext("recovery-tab", 100);
    });
    if (!reclaimed) throw new Error("Expired lease was not reclaimable");

    const staleAck = await (claimA ? pageA : pageB).evaluate(
      async function acknowledgeStaleClaim(claim: BrowserClaim) {
        return (window as VerificationWindow).__councilQueue!.acknowledge(claim);
      },
      staleClaim,
    );
    if (staleAck !== false) throw new Error("Expired owner was able to acknowledge a reclaimed intent");

    const freshAck = await reclaimPage.evaluate(
      async function acknowledgeFreshClaim(claim: BrowserClaim) {
        return (window as VerificationWindow).__councilQueue!.acknowledge(claim);
      },
      reclaimed,
    );
    if (freshAck !== true) throw new Error("Current owner could not acknowledge its claim");

    await pageA.evaluate(async function publishBeforeReload() {
      const queue = (window as VerificationWindow).__councilQueue!;
      await queue!.publish({
        intentId: "browser-restart-persistence",
        requester: "BROWSER-VERIFICATION",
        objective: "Verify durable intent survives page reload",
        question: "Does IndexedDB retain pending work after reload?",
        checkpoint: "BROWSER-RESTART-PERSISTENCE",
      });
      queue!.close();
    });
    await pageB.evaluate(function closeSecondQueue() { (window as VerificationWindow).__councilQueue!.close(); });

    await pageA.reload();
    const persistence = await pageA.evaluate(async function verifyReloadPersistence({ modulePath, databaseName }) {
      const { IndexedDbCouncilWorkIntentQueue } = await import(modulePath);
      const queue = new IndexedDbCouncilWorkIntentQueue({
        databaseName,
        channelName: `${databaseName}:verification`,
        createToken: () => "restart-verification-token",
      });
      const size = await queue.size();
      const claim = await queue.claimNext("restarted-tab", 1_000);
      const acknowledged = claim ? await queue.acknowledge(claim) : false;
      queue.close();
      return { size, intentId: claim?.intent.intentId ?? null, acknowledged };
    }, { modulePath, databaseName });

    if (persistence.size !== 1 ||
        persistence.intentId !== "browser-restart-persistence" ||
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
