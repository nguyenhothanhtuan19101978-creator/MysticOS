import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { chromium } from "playwright";
import { createServer } from "vite";

const HOST = "127.0.0.1";
const databaseName = `mysticos-research-run-verification-${randomUUID()}`;
const modulePath = "/src/features/mystic-number-lab/research/IndexedDbExperimentPersistence.ts";
const contractsPath = "/src/features/mystic-number-lab/research/ExperimentRunContracts.ts";
const snapshotPath = "/src/features/mystic-number-lab/research/ImmutableSnapshotStore.ts";
const runtimePath = "/src/features/mystic-number-lab/research/MysticNumberLabResearchRuntime.ts";
const canonicalizationPath = "/src/features/mystic-number-lab/research/CategoricalHMMCanonicalization.ts";
const hmmPath = "/src/features/mystic-number-lab/research/CategoricalHMM.ts";

async function main(): Promise<void> {
    const server = await createServer({
        configFile: "vite.config.ts",
        logLevel: "error",
        server: { host: HOST, port: 0, strictPort: false, hmr: false }
    });
    const profileDir = await mkdtemp(join(tmpdir(), "mysticos-research-profile-"));
    let context: Awaited<ReturnType<typeof chromium.launchPersistentContext>> | undefined;

    try {
        await server.listen();
        const address = server.httpServer?.address();
        if (!address || typeof address === "string") {
            throw new Error("Vite did not expose a TCP address for browser verification.");
        }
        const baseUrl = `http://${HOST}:${address.port}`;
        context = await chromium.launchPersistentContext(profileDir, { headless: true });
        const page = await context.newPage();
        await page.addInitScript({
            content: "globalThis.__name = function(target, value) { Object.defineProperty(target, 'name', { value, configurable: true }); return target; };"
        });
        await page.goto(baseUrl, { waitUntil: "domcontentloaded" });

        const result = await page.evaluate(async (input) => {
            const [{ IndexedDbExperimentPersistence, IndexedDbExperimentRunStore },
                { validateExperimentRunRecord }, { hashExperimentSnapshotPayload },
                { canonicalizeP3MeasurementSnapshotPayload }, { CATEGORICAL_HMM_ALGORITHM }] = await Promise.all([
                import(input.modulePath),
                import(input.contractsPath),
                import(input.snapshotPath),
                import(input.canonicalizationPath),
                import(input.hmmPath)
            ]);
            const snapshots = new IndexedDbExperimentPersistence({ databaseName: input.databaseName });
            const runs = new IndexedDbExperimentRunStore({ databaseName: input.databaseName });
            const secondWorker = new IndexedDbExperimentRunStore({ databaseName: input.databaseName });
            const hash = "sha256:" + "a".repeat(64);
            const queued = validateExperimentRunRecord({
                schemaVersion: 1,
                runId: "browser-durable-run-001",
                experimentId: "browser-durable-experiment",
                status: "queued",
                createdAt: "2026-11-30T00:00:00.000Z",
                dataset: {
                    datasetVersion: "browser-v1",
                    lotteryTypeId: "lotto",
                    regionId: "north",
                    definitionVersion: "1",
                    drawCount: 1,
                    contentHash: hash
                },
                codeVersion: { gitSha: "a".repeat(40), applicationVersion: "1.0.0" },
                runtime: {
                    runtimeName: "browser",
                    runtimeVersion: "chromium",
                    dependencyLockHash: "sha256:" + "b".repeat(64)
                },
                configuration: {
                    window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 1 },
                    methods: [{ methodId: "csi-v1", methodVersion: "1.0.0" }],
                    nullModels: [],
                    hypothesis: { hypothesisId: "hypothesis-browser", hypothesisVersion: "1.0.0" }
                },
                artifacts: []
            });
            const requestHash = await hashExperimentSnapshotPayload(queued);

            // Hash validation is case-insensitive, so durable claim/replay and
            // readback must treat uppercase hexadecimal fingerprints identically.
            const caseVariantRun = validateExperimentRunRecord({
                ...queued,
                runId: "browser-request-hash-case-011",
                experimentId: "browser-request-hash-case"
            });
            const caseVariantHash = await hashExperimentSnapshotPayload(caseVariantRun);
            const uppercaseClaim = await runs.claim({
                run: caseVariantRun,
                requestHash: caseVariantHash.toUpperCase(),
                now: "2026-11-30T00:00:00.100Z",
                leaseMilliseconds: 60_000,
                token: "uppercase-fingerprint-worker"
            });
            const uppercaseReadback = await runs.get(caseVariantRun.runId);
            const lowercaseReplay = await runs.claim({
                run: caseVariantRun,
                requestHash: caseVariantHash,
                now: "2026-11-30T00:00:00.101Z",
                leaseMilliseconds: 60_000,
                token: "lowercase-fingerprint-replay"
            });
            const uppercaseRequestHashCanonicalized = uppercaseClaim.kind === "acquired" &&
                uppercaseReadback?.runId === caseVariantRun.runId &&
                lowercaseReplay.kind === "busy";
            if (!uppercaseRequestHashCanonicalized) {
                throw new Error("Equivalent uppercase/lowercase request fingerprints did not replay consistently.");
            }

            // Two independent IndexedDB connections race to create the same
            // runId at the same instant. The read/write transaction must grant
            // exactly one lease and report the other worker as busy.
            const raceQueued = validateExperimentRunRecord({
                ...queued,
                runId: "browser-concurrent-first-claim-004",
                experimentId: "browser-concurrent-first-claim"
            });
            const raceRequestHash = await hashExperimentSnapshotPayload(raceQueued);
            const raceWorkerA = new IndexedDbExperimentRunStore({ databaseName: input.databaseName });
            const raceWorkerB = new IndexedDbExperimentRunStore({ databaseName: input.databaseName });
            const [raceClaimA, raceClaimB] = await Promise.all([
                raceWorkerA.claim({
                    run: raceQueued,
                    requestHash: raceRequestHash,
                    now: "2026-11-30T00:00:00.500Z",
                    leaseMilliseconds: 60_000,
                    token: "race-worker-a"
                }),
                raceWorkerB.claim({
                    run: raceQueued,
                    requestHash: raceRequestHash,
                    now: "2026-11-30T00:00:00.500Z",
                    leaseMilliseconds: 60_000,
                    token: "race-worker-b"
                })
            ]);
            const raceKinds = [raceClaimA.kind, raceClaimB.kind].sort();
            if (raceKinds[0] !== "acquired" || raceKinds[1] !== "busy") {
                throw new Error("Concurrent first claim did not produce exactly one acquired lease and one busy worker.");
            }
            raceWorkerA.close();
            raceWorkerB.close();

            // Two independent workers race to take over an expired lease.
            // The previous owner must be fenced as soon as one replacement wins.
            const takeoverQueued = validateExperimentRunRecord({
                ...queued,
                runId: "browser-concurrent-expired-takeover-005",
                experimentId: "browser-concurrent-expired-takeover"
            });
            const takeoverRequestHash = await hashExperimentSnapshotPayload(takeoverQueued);
            const expiredOwner = new IndexedDbExperimentRunStore({ databaseName: input.databaseName });
            const takeoverWorkerA = new IndexedDbExperimentRunStore({ databaseName: input.databaseName });
            const takeoverWorkerB = new IndexedDbExperimentRunStore({ databaseName: input.databaseName });
            const expiredClaim = await expiredOwner.claim({
                run: takeoverQueued,
                requestHash: takeoverRequestHash,
                now: "2026-11-30T00:00:10.000Z",
                leaseMilliseconds: 1_000,
                token: "expired-original-owner"
            });
            if (expiredClaim.kind !== "acquired") {
                throw new Error("Initial owner did not acquire the takeover-race run.");
            }
            const [takeoverClaimA, takeoverClaimB] = await Promise.all([
                takeoverWorkerA.claim({
                    run: takeoverQueued,
                    requestHash: takeoverRequestHash,
                    now: "2026-11-30T00:00:11.001Z",
                    leaseMilliseconds: 60_000,
                    token: "takeover-worker-a"
                }),
                takeoverWorkerB.claim({
                    run: takeoverQueued,
                    requestHash: takeoverRequestHash,
                    now: "2026-11-30T00:00:11.001Z",
                    leaseMilliseconds: 60_000,
                    token: "takeover-worker-b"
                })
            ]);
            const takeoverKinds = [takeoverClaimA.kind, takeoverClaimB.kind].sort();
            if (takeoverKinds[0] !== "acquired" || takeoverKinds[1] !== "busy") {
                throw new Error("Concurrent expired-lease takeover did not produce exactly one acquired lease and one busy worker.");
            }
            let staleTakeoverRenewRejected = false;
            try {
                await expiredOwner.renew({
                    runId: takeoverQueued.runId,
                    token: expiredClaim.token,
                    now: "2026-11-30T00:00:11.002Z",
                    leaseMilliseconds: 60_000
                });
            } catch {
                staleTakeoverRenewRejected = true;
            }
            if (!staleTakeoverRenewRejected) {
                throw new Error("Expired original owner renewed its lease after a replacement worker took over.");
            }
            const winningTakeover = takeoverClaimA.kind === "acquired" ? takeoverClaimA : takeoverClaimB;
            const winningStore = takeoverClaimA.kind === "acquired" ? takeoverWorkerA : takeoverWorkerB;
            await winningStore.renew({
                runId: takeoverQueued.runId,
                token: winningTakeover.token,
                now: "2026-11-30T00:00:11.003Z",
                leaseMilliseconds: 60_000
            });
            expiredOwner.close();
            takeoverWorkerA.close();
            takeoverWorkerB.close();

            // Exact boundary: leaseExpiresAt === now is expired for both the
            // current owner and a replacement claimant.
            const boundaryRun = validateExperimentRunRecord({
                ...queued,
                runId: "browser-lease-expiry-boundary-006",
                experimentId: "browser-lease-expiry-boundary"
            });
            const boundaryHash = await hashExperimentSnapshotPayload(boundaryRun);
            const boundaryOwner = new IndexedDbExperimentRunStore({ databaseName: input.databaseName });
            const boundarySuccessor = new IndexedDbExperimentRunStore({ databaseName: input.databaseName });
            const boundaryClaim = await boundaryOwner.claim({
                run: boundaryRun,
                requestHash: boundaryHash,
                now: "2026-11-30T00:00:20.000Z",
                leaseMilliseconds: 1_000,
                token: "boundary-owner"
            });
            if (boundaryClaim.kind !== "acquired") throw new Error("Boundary owner failed to acquire lease.");
            let exactExpiryRenewRejected = false;
            try {
                await boundaryOwner.renew({
                    runId: boundaryRun.runId,
                    token: boundaryClaim.token,
                    now: "2026-11-30T00:00:21.000Z",
                    leaseMilliseconds: 1_000
                });
            } catch {
                exactExpiryRenewRejected = true;
            }
            const exactExpiryTakeover = await boundarySuccessor.claim({
                run: boundaryRun,
                requestHash: boundaryHash,
                now: "2026-11-30T00:00:21.000Z",
                leaseMilliseconds: 10_000,
                token: "boundary-successor"
            });
            const exactExpiryTakeoverAcquired = exactExpiryTakeover.kind === "acquired";
            if (!exactExpiryRenewRejected || !exactExpiryTakeoverAcquired) {
                throw new Error("Exact lease-expiry boundary was not treated as expired.");
            }
            boundaryOwner.close();
            boundarySuccessor.close();

            // A store-level high-water mark rejects clock rollback across
            // independent connections, while allowing a later canonical time.
            const clockRun = validateExperimentRunRecord({
                ...queued,
                runId: "browser-lease-clock-regression-007",
                experimentId: "browser-lease-clock-regression"
            });
            const clockHash = await hashExperimentSnapshotPayload(clockRun);
            const clockOwner = new IndexedDbExperimentRunStore({ databaseName: input.databaseName });
            const clockObserver = new IndexedDbExperimentRunStore({ databaseName: input.databaseName });
            const clockClaim = await clockOwner.claim({
                run: clockRun,
                requestHash: clockHash,
                now: "2026-11-30T00:00:30.000Z",
                leaseMilliseconds: 10_000,
                token: "clock-owner"
            });
            if (clockClaim.kind !== "acquired") throw new Error("Clock regression owner failed to acquire lease.");
            let clockRollbackRenewRejected = false;
            try {
                await clockOwner.renew({
                    runId: clockRun.runId,
                    token: clockClaim.token,
                    now: "2026-11-30T00:00:29.999Z",
                    leaseMilliseconds: 10_000
                });
            } catch {
                clockRollbackRenewRejected = true;
            }
            let clockRollbackClaimRejected = false;
            try {
                await clockObserver.claim({
                    run: clockRun,
                    requestHash: clockHash,
                    now: "2026-11-30T00:00:29.999Z",
                    leaseMilliseconds: 10_000,
                    token: "clock-rollback-claim"
                });
            } catch {
                clockRollbackClaimRejected = true;
            }
            let nonCanonicalTimestampRejected = false;
            try {
                await clockOwner.renew({
                    runId: clockRun.runId,
                    token: clockClaim.token,
                    now: "2026-11-30",
                    leaseMilliseconds: 10_000
                });
            } catch {
                nonCanonicalTimestampRejected = true;
            }
            await clockOwner.renew({
                runId: clockRun.runId,
                token: clockClaim.token,
                now: "2026-11-30T00:00:30.001Z",
                leaseMilliseconds: 10_000
            });
            const clockForwardRenewAccepted = true;
            await clockOwner.save({
                run: validateExperimentRunRecord({
                    ...clockRun,
                    status: "running",
                    startedAt: "2026-11-30T00:00:30.002Z"
                }),
                token: clockClaim.token,
                now: "2026-11-30T00:00:30.002Z",
                leaseMilliseconds: 10_000
            });
            const clockSnapshotPayload = { stage: "clock-watermark-probe" };
            let clockRollbackAppendRejected = false;
            try {
                await snapshots.append({
                    snapshotId: clockRun.runId + ":clock-rollback",
                    runId: clockRun.runId,
                    createdAt: "2026-11-30T00:00:30.003Z",
                    contentHash: await hashExperimentSnapshotPayload(clockSnapshotPayload),
                    payload: clockSnapshotPayload
                }, {
                    runId: clockRun.runId,
                    leaseToken: clockClaim.token,
                    now: "2026-11-30T00:00:30.001Z"
                });
            } catch {
                clockRollbackAppendRejected = true;
            }
            if (!clockRollbackRenewRejected || !clockRollbackClaimRejected ||
                !nonCanonicalTimestampRejected || !clockForwardRenewAccepted ||
                !clockRollbackAppendRejected) {
                throw new Error("Lease clock regression/canonical timestamp checks failed.");
            }
            clockOwner.close();
            clockObserver.close();

            // Crash-consistency simulation: force a synchronous failure after
            // snapshot.add and watermark put are queued but before commit.
            // IndexedDB must roll back both writes atomically.
            const crashRun = validateExperimentRunRecord({
                ...queued,
                runId: "browser-append-transaction-rollback-008",
                experimentId: "browser-append-transaction-rollback"
            });
            const crashHash = await hashExperimentSnapshotPayload(crashRun);
            const crashRunStore = new IndexedDbExperimentRunStore({ databaseName: input.databaseName });
            const crashClaim = await crashRunStore.claim({
                run: crashRun,
                requestHash: crashHash,
                now: "2026-11-30T00:05:00.000Z",
                leaseMilliseconds: 60_000,
                token: "crash-consistency-worker"
            });
            if (crashClaim.kind !== "acquired") throw new Error("Crash-consistency run was not claimed.");
            const crashRunning = validateExperimentRunRecord({
                ...crashRun,
                status: "running",
                startedAt: "2026-11-30T00:05:00.000Z"
            });
            await crashRunStore.save({
                run: crashRunning,
                token: crashClaim.token,
                now: "2026-11-30T00:05:00.001Z",
                leaseMilliseconds: 60_000
            });
            const crashPayload = { stage: "crash-consistency", marker: "atomic-append" };
            const crashSnapshot = {
                snapshotId: crashRun.runId + ":crash-consistency",
                runId: crashRun.runId,
                createdAt: "2026-11-30T00:05:00.002Z",
                contentHash: await hashExperimentSnapshotPayload(crashPayload),
                payload: crashPayload
            };
            let appendTransactionAbortObserved = false;
            const faultedPersistence = new IndexedDbExperimentPersistence({
                databaseName: input.databaseName,
                beforeAppendCommit: function () { throw new Error("injected-before-commit"); }
            });
            try {
                await faultedPersistence.append(crashSnapshot, {
                    runId: crashRun.runId,
                    leaseToken: crashClaim.token,
                    now: "2026-11-30T00:05:00.002Z"
                });
            } catch (error) {
                appendTransactionAbortObserved = String(error).includes("injected-before-commit");
            }
            const rollbackSnapshotAbsent = await snapshots.get(crashSnapshot.snapshotId) === undefined;
            const rollbackWatermarkUnchanged = await new Promise<boolean>(function (resolve, reject) {
                    const request = indexedDB.open(input.databaseName, 2);
                    request.onerror = function () { reject(request.error); };
                    request.onsuccess = function () {
                        const database = request.result;
                        const transaction = database.transaction("experiment-runs", "readonly");
                        const get = transaction.objectStore("experiment-runs").get(crashRun.runId);
                        get.onerror = function () { reject(get.error); };
                        get.onsuccess = function () {
                            const record = get.result as { lastObservedAt?: number } | undefined;
                            resolve(record?.lastObservedAt === Date.parse("2026-11-30T00:05:00.001Z"));
                        };
                        transaction.oncomplete = function () { database.close(); };
                        transaction.onerror = function () { reject(transaction.error); };
                    };
                });
            faultedPersistence.close();
            if (!appendTransactionAbortObserved || !rollbackSnapshotAbsent || !rollbackWatermarkUnchanged) {
                throw new Error("Injected append failure did not roll back snapshot and lease watermark atomically.");
            }
            await snapshots.append(crashSnapshot, {
                runId: crashRun.runId,
                leaseToken: crashClaim.token,
                now: "2026-11-30T00:05:00.002Z"
            });
            const appendRetryCommitted = await snapshots.get(crashSnapshot.snapshotId) !== undefined;
            crashRunStore.close();
            if (!appendRetryCommitted) throw new Error("Snapshot append retry did not commit after transaction rollback.");

            const claim = await runs.claim({
                run: queued,
                requestHash,
                now: "2026-11-30T00:00:01.000Z",
                leaseMilliseconds: 60_000,
                token: "browser-worker-one"
            });
            if (claim.kind !== "acquired") throw new Error("First browser worker did not acquire the run.");
            const competing = await secondWorker.claim({
                run: queued,
                requestHash,
                now: "2026-11-30T00:00:02.000Z",
                leaseMilliseconds: 60_000,
                token: "browser-worker-two"
            });
            if (competing.kind !== "busy") throw new Error("A competing tab acquired an active run lease.");
            const requestConflict = await secondWorker.claim({
                run: queued,
                requestHash: "sha256:" + "d".repeat(64),
                now: "2026-11-30T00:00:02.500Z",
                leaseMilliseconds: 60_000,
                token: "browser-conflicting-worker"
            });
            if (requestConflict.kind !== "conflict") {
                throw new Error("Durable run store accepted a reused run ID with a different request hash.");
            }

            const running = validateExperimentRunRecord({
                ...queued,
                status: "running",
                startedAt: "2026-11-30T00:00:03.000Z"
            });
            await runs.save({
                run: running,
                token: claim.token,
                now: "2026-11-30T00:00:03.000Z",
                leaseMilliseconds: 60_000
            });

            // Artifact history is append-only: existing references must remain
            // an unchanged prefix, not merely survive somewhere in the array.
            const orderQueued = validateExperimentRunRecord({
                ...queued,
                runId: "browser-artifact-order-012",
                experimentId: "browser-artifact-order"
            });
            const orderRequestHash = await hashExperimentSnapshotPayload(orderQueued);
            const orderClaim = await runs.claim({
                run: orderQueued,
                requestHash: orderRequestHash,
                now: "2026-11-30T00:00:02.900Z",
                leaseMilliseconds: 60_000,
                token: "artifact-order-worker"
            });
            if (orderClaim.kind !== "acquired") {
                throw new Error("Artifact-order run was not claimed.");
            }
            // Persist the claimed run as running before appending snapshots.
            // Snapshot persistence is fenced against the durable run state.
            const orderRunningBase = validateExperimentRunRecord({
                ...orderQueued,
                status: "running",
                startedAt: "2026-11-30T00:00:02.900Z",
                artifacts: []
            });
            await runs.save({
                run: orderRunningBase,
                token: orderClaim.token,
                now: "2026-11-30T00:00:02.900Z",
                leaseMilliseconds: 60_000
            });
            const orderPayloadA = { stage: "artifact-order-a", value: 1 };
            const orderPayloadB = { stage: "artifact-order-b", value: 2 };
            const orderSnapshotA = {
                snapshotId: orderQueued.runId + ":a",
                runId: orderQueued.runId,
                createdAt: "2026-11-30T00:00:02.901Z",
                contentHash: await hashExperimentSnapshotPayload(orderPayloadA),
                payload: orderPayloadA
            };
            const orderSnapshotB = {
                snapshotId: orderQueued.runId + ":b",
                runId: orderQueued.runId,
                createdAt: "2026-11-30T00:00:02.902Z",
                contentHash: await hashExperimentSnapshotPayload(orderPayloadB),
                payload: orderPayloadB
            };
            await snapshots.append(orderSnapshotA, {
                runId: orderQueued.runId,
                leaseToken: orderClaim.token,
                now: "2026-11-30T00:00:02.901Z"
            });
            await snapshots.append(orderSnapshotB, {
                runId: orderQueued.runId,
                leaseToken: orderClaim.token,
                now: "2026-11-30T00:00:02.902Z"
            });
            const orderArtifactA = {
                artifactId: orderSnapshotA.snapshotId,
                stage: "p3_measurement" as const,
                methodId: "method-a",
                methodVersion: "1.0.0",
                contentHash: orderSnapshotA.contentHash,
                mediaType: "application/json"
            };
            const orderArtifactB = {
                ...orderArtifactA,
                artifactId: orderSnapshotB.snapshotId,
                methodId: "method-b",
                contentHash: orderSnapshotB.contentHash
            };
            const orderRunning = validateExperimentRunRecord({
                ...orderQueued,
                status: "running",
                startedAt: "2026-11-30T00:00:02.900Z",
                artifacts: [orderArtifactA, orderArtifactB]
            });
            await runs.save({
                run: orderRunning,
                token: orderClaim.token,
                now: "2026-11-30T00:00:02.903Z",
                leaseMilliseconds: 60_000
            });
            let artifactOrderReorderingRejected = false;
            try {
                await runs.save({
                    run: validateExperimentRunRecord({
                        ...orderRunning,
                        artifacts: [orderArtifactB, orderArtifactA]
                    }),
                    token: orderClaim.token,
                    now: "2026-11-30T00:00:02.904Z",
                    leaseMilliseconds: 60_000
                });
            } catch (error) {
                artifactOrderReorderingRejected =
                    String(error).includes("append-only and must retain their original order");
            }
            if (!artifactOrderReorderingRejected) {
                throw new Error("Durable run store accepted reordered artifact history.");
            }

            const rawHmm = {
                algorithm: CATEGORICAL_HMM_ALGORITHM,
                evaluationId: "durable-canonical-hmm",
                version: "1.0.0",
                stateCount: 2,
                observationCount: 3,
                logLikelihood: -3.25,
                parameters: {
                    initialProbabilities: [0.7, 0.3],
                    transitionMatrix: [[0.8, 0.2], [0.1, 0.9]],
                    emissionMatrix: [0, 1].map(state => {
                        const values = new Array<number>(100).fill(0);
                        values[7] = state === 0 ? 0.8 : 0.1;
                        values[8] = state === 0 ? 0.1 : 0.8;
                        values[9] = 0.1;
                        return values;
                    })
                },
                filteredProbabilities: [[0.8, 0.2], [0.3, 0.7]],
                posteriorProbabilities: [[0.7, 0.3], [0.2, 0.8]],
                statePath: [0, 1],
                adapterNote: "persist-me"
            };
            const payload = canonicalizeP3MeasurementSnapshotPayload({
                stage: "p3_measurement",
                measurements: { csi: { score: 0.5 }, hmm: rawHmm }
            });
            const contentHash = await hashExperimentSnapshotPayload(payload);
            const snapshot = {
                snapshotId: queued.runId + ":p3-measurement",
                runId: queued.runId,
                createdAt: "2026-11-30T00:00:04.000Z",
                contentHash,
                payload
            };
            let missingFenceRejected = false;
            try {
                await snapshots.append(snapshot);
            } catch {
                missingFenceRejected = true;
            }
            if (!missingFenceRejected) throw new Error("Durable snapshot append accepted a missing lease fence.");
            let mismatchedRunIdRejected = false;
            try {
                await snapshots.append(snapshot, {
                    runId: "another-run",
                    leaseToken: claim.token,
                    now: "2026-11-30T00:00:04.000Z"
                });
            } catch {
                mismatchedRunIdRejected = true;
            }
            if (!mismatchedRunIdRejected) throw new Error("Durable snapshot append accepted a mismatched run ID.");
            await snapshots.append(snapshot, {
                runId: queued.runId,
                leaseToken: claim.token,
                now: "2026-11-30T00:00:04.000Z"
            });
            // Identical append is idempotent; a different payload under this ID is rejected.
            await snapshots.append({ ...snapshot, createdAt: "2026-11-30T00:00:05.000Z" }, {
                runId: queued.runId,
                leaseToken: claim.token,
                now: "2026-11-30T00:00:05.000Z"
            });
            let changedSnapshotRejected = false;
            try {
                const changedPayload = { stage: "p3_measurement", measurements: { csi: { score: 0.9 } } };
                await snapshots.append({
                    ...snapshot,
                    contentHash: await hashExperimentSnapshotPayload(changedPayload),
                    payload: changedPayload
                }, {
                    runId: queued.runId,
                    leaseToken: claim.token,
                    now: "2026-11-30T00:00:05.000Z"
                });
            } catch {
                changedSnapshotRejected = true;
            }
            if (!changedSnapshotRejected) throw new Error("Snapshot ID reuse with changed content was accepted.");

            // A second run proves the snapshot write itself is fenced, not only
            // the lifecycle update. Worker one loses its lease; worker two takes over.
            const interruptedQueued = validateExperimentRunRecord({
                ...queued,
                runId: "browser-interrupted-after-snapshot-002",
                experimentId: "browser-interrupted-experiment"
            });
            const interruptedRequestHash = await hashExperimentSnapshotPayload(interruptedQueued);
            const interruptedClaim = await runs.claim({
                run: interruptedQueued,
                requestHash: interruptedRequestHash,
                now: "2026-11-30T00:01:00.000Z",
                leaseMilliseconds: 1_000,
                token: "interrupted-worker-one"
            });
            if (interruptedClaim.kind !== "acquired") throw new Error("Interrupted worker did not acquire its run.");
            const interruptedRunning = validateExperimentRunRecord({
                ...interruptedQueued,
                status: "running",
                startedAt: "2026-11-30T00:01:00.000Z"
            });
            await runs.save({
                run: interruptedRunning,
                token: interruptedClaim.token,
                now: "2026-11-30T00:01:00.000Z",
                leaseMilliseconds: 1_000
            });
            let expiredLeaseRejected = false;
            try {
                await snapshots.append({
                    snapshotId: interruptedQueued.runId + ":expired-lease-probe",
                    runId: interruptedQueued.runId,
                    createdAt: "2026-11-30T00:01:01.500Z",
                    contentHash: await hashExperimentSnapshotPayload({ stage: "expired-lease-probe" }),
                    payload: { stage: "expired-lease-probe" }
                }, {
                    runId: interruptedQueued.runId,
                    leaseToken: interruptedClaim.token,
                    now: "2026-11-30T00:01:01.500Z"
                });
            } catch {
                expiredLeaseRejected = true;
            }
            if (!expiredLeaseRejected) throw new Error("An expired lease was allowed to append a snapshot.");
            const takeover = await secondWorker.claim({
                run: interruptedQueued,
                requestHash: interruptedRequestHash,
                now: "2026-11-30T00:01:02.000Z",
                leaseMilliseconds: 60_000,
                token: "interrupted-worker-two"
            });
            if (takeover.kind !== "acquired") throw new Error("Replacement worker could not reclaim expired run.");
            let staleRenewRejected = false;
            try {
                await runs.renew({
                    runId: interruptedQueued.runId,
                    token: interruptedClaim.token,
                    now: "2026-11-30T00:01:02.050Z",
                    leaseMilliseconds: 60_000
                });
            } catch {
                staleRenewRejected = true;
            }
            if (!staleRenewRejected) throw new Error("A stale worker renewed a lease after takeover.");
            let staleStateWriteRejected = false;
            try {
                await runs.save({
                    run: interruptedRunning,
                    token: interruptedClaim.token,
                    now: "2026-11-30T00:01:02.060Z",
                    leaseMilliseconds: 60_000
                });
            } catch {
                staleStateWriteRejected = true;
            }
            if (!staleStateWriteRejected) throw new Error("A stale worker updated run state after takeover.");
            const interruptedPayload = { stage: "p3_measurement", measurements: { csi: { score: 0.33 } } };
            const interruptedSnapshot = {
                snapshotId: interruptedQueued.runId + ":p3-measurement",
                runId: interruptedQueued.runId,
                createdAt: "2026-11-30T00:01:02.000Z",
                contentHash: await hashExperimentSnapshotPayload(interruptedPayload),
                payload: interruptedPayload
            };
            let staleWorkerSnapshotRejected = false;
            try {
                await snapshots.append(interruptedSnapshot, {
                    runId: interruptedQueued.runId,
                    leaseToken: interruptedClaim.token,
                    now: "2026-11-30T00:01:02.100Z"
                });
            } catch {
                staleWorkerSnapshotRejected = true;
            }
            if (!staleWorkerSnapshotRejected) {
                throw new Error("A stale worker appended a snapshot after lease takeover.");
            }
            await snapshots.append(interruptedSnapshot, {
                runId: interruptedQueued.runId,
                leaseToken: takeover.token,
                now: "2026-11-30T00:01:02.200Z"
            });

            // A third run crashes before its first snapshot; restart must reclaim it.
            const interruptedBeforeSnapshot = validateExperimentRunRecord({
                ...queued,
                runId: "browser-interrupted-before-snapshot-003",
                experimentId: "browser-interrupted-before-snapshot"
            });
            const beforeSnapshotHash = await hashExperimentSnapshotPayload(interruptedBeforeSnapshot);
            const beforeSnapshotClaim = await runs.claim({
                run: interruptedBeforeSnapshot,
                requestHash: beforeSnapshotHash,
                now: "2026-11-30T00:03:00.000Z",
                leaseMilliseconds: 1_000,
                token: "before-snapshot-worker-one"
            });
            if (beforeSnapshotClaim.kind !== "acquired") throw new Error("Pre-snapshot crash run was not claimed.");
            await runs.save({
                run: validateExperimentRunRecord({
                    ...interruptedBeforeSnapshot,
                    status: "running",
                    startedAt: "2026-11-30T00:03:00.000Z"
                }),
                token: beforeSnapshotClaim.token,
                now: "2026-11-30T00:03:00.000Z",
                leaseMilliseconds: 1_000
            });

            // Regression: run-save must reject a snapshot whose payload
            // was tampered after append even if its stored contentHash and
            // artifact reference still agree.
            const idempotentTamperDatabaseName = input.databaseName + "-idempotent-append-corrupt";
            const idempotentTamperRuns = new IndexedDbExperimentRunStore({ databaseName: idempotentTamperDatabaseName });
            const idempotentTamperSnapshots = new IndexedDbExperimentPersistence({ databaseName: idempotentTamperDatabaseName });
            const idempotentTamperQueued = validateExperimentRunRecord({
                ...queued,
                runId: "browser-idempotent-append-corrupt-011",
                experimentId: "browser-idempotent-append-corrupt"
            });
            const idempotentTamperHash = await hashExperimentSnapshotPayload(idempotentTamperQueued);
            const idempotentTamperClaim = await idempotentTamperRuns.claim({
                run: idempotentTamperQueued,
                requestHash: idempotentTamperHash,
                now: "2026-11-30T00:06:00.000Z",
                leaseMilliseconds: 60_000,
                token: "idempotent-append-worker"
            });
            if (idempotentTamperClaim.kind !== "acquired") throw new Error("Idempotent-append regression claim failed.");
            const idempotentTamperRunning = validateExperimentRunRecord({
                ...idempotentTamperQueued,
                status: "running",
                startedAt: "2026-11-30T00:06:00.001Z"
            });
            await idempotentTamperRuns.save({
                run: idempotentTamperRunning,
                token: idempotentTamperClaim.token,
                now: "2026-11-30T00:06:00.001Z",
                leaseMilliseconds: 60_000
            });
            const idempotentTamperSnapshot = {
                ...snapshot,
                snapshotId: idempotentTamperQueued.runId + ":probe",
                runId: idempotentTamperQueued.runId,
                createdAt: "2026-11-30T00:06:00.002Z"
            };
            const idempotentTamperContentHash = await hashExperimentSnapshotPayload(idempotentTamperSnapshot.payload);
            const idempotentTamperVerified = { ...idempotentTamperSnapshot, contentHash: idempotentTamperContentHash };
            await idempotentTamperSnapshots.append(idempotentTamperVerified, {
                runId: idempotentTamperQueued.runId,
                leaseToken: idempotentTamperClaim.token,
                now: "2026-11-30T00:06:00.002Z"
            });
            const idempotentTamperDb = await new Promise(function (resolve, reject) {
                const request = indexedDB.open(idempotentTamperDatabaseName, 2);
                request.onsuccess = function () { resolve(request.result); };
                request.onerror = function () { reject(request.error); };
            });
            await new Promise(function (resolve, reject) {
                const transaction = idempotentTamperDb.transaction("experiment-snapshots", "readwrite");
                const store = transaction.objectStore("experiment-snapshots");
                const request = store.get(idempotentTamperVerified.snapshotId);
                request.onsuccess = function () {
                    const record = request.result;
                    store.put({ ...record, payload: { ...record.payload, tamper: "same-hash-field" } });
                };
                transaction.oncomplete = resolve;
                transaction.onerror = function () { reject(transaction.error); };
            });
            idempotentTamperDb.close();
            let idempotentAppendCorruptionRejected = false;
            try {
                await idempotentTamperSnapshots.append(idempotentTamperVerified, {
                    runId: idempotentTamperQueued.runId,
                    leaseToken: idempotentTamperClaim.token,
                    now: "2026-11-30T00:06:00.003Z"
                });
            } catch (error) {
                idempotentAppendCorruptionRejected = String(error).includes("snapshot hash mismatch");
            }
            const idempotentTamperRunAfter = await idempotentTamperRuns.get(idempotentTamperQueued.runId);
            if (!idempotentAppendCorruptionRejected ||
                idempotentTamperRunAfter?.status !== "running") {
                throw new Error("Idempotent append accepted a corrupted existing snapshot.");
            }
            idempotentTamperRuns.close();
            idempotentTamperSnapshots.close();

            const corruptArtifactDatabaseName = input.databaseName + "-artifact-payload-corrupt";
            const corruptArtifactRuns = new IndexedDbExperimentRunStore({
                databaseName: corruptArtifactDatabaseName
            });
            const corruptArtifactSnapshots = new IndexedDbExperimentPersistence({
                databaseName: corruptArtifactDatabaseName
            });
            const corruptArtifactQueued = validateExperimentRunRecord({
                ...idempotentTamperQueued,
                runId: "browser-artifact-payload-corrupt-010",
                experimentId: "browser-artifact-payload-corrupt"
            });
            const corruptArtifactHash = await hashExperimentSnapshotPayload(corruptArtifactQueued);
            const corruptArtifactClaim = await corruptArtifactRuns.claim({
                run: corruptArtifactQueued,
                requestHash: corruptArtifactHash,
                now: "2026-11-30T00:05:00.000Z",
                leaseMilliseconds: 60_000,
                token: "artifact-integrity-worker"
            });
            if (corruptArtifactClaim.kind !== "acquired") {
                throw new Error("Corrupt-artifact regression run was not claimed.");
            }
            const corruptArtifactRunning = validateExperimentRunRecord({
                ...corruptArtifactQueued,
                status: "running",
                startedAt: "2026-11-30T00:05:00.001Z"
            });
            await corruptArtifactRuns.save({
                run: corruptArtifactRunning,
                token: corruptArtifactClaim.token,
                now: "2026-11-30T00:05:00.001Z",
                leaseMilliseconds: 60_000
            });
            const corruptArtifactSnapshot = {
                ...snapshot,
                snapshotId: corruptArtifactQueued.runId + ":p3-measurement",
                runId: corruptArtifactQueued.runId,
                createdAt: "2026-11-30T00:05:00.002Z"
            };
            const corruptArtifactContentHash = await hashExperimentSnapshotPayload(corruptArtifactSnapshot.payload);
            const corruptArtifactVerifiedSnapshot = {
                ...corruptArtifactSnapshot,
                contentHash: corruptArtifactContentHash
            };
            await corruptArtifactSnapshots.append(corruptArtifactVerifiedSnapshot, {
                runId: corruptArtifactQueued.runId,
                leaseToken: corruptArtifactClaim.token,
                now: "2026-11-30T00:05:00.002Z"
            });
            const corruptArtifactDb = await new Promise(function (resolve, reject) {
                const request = indexedDB.open(corruptArtifactDatabaseName, 2);
                request.onsuccess = function () { resolve(request.result); };
                request.onerror = function () { reject(request.error); };
            });
            await new Promise(function (resolve, reject) {
                const transaction = corruptArtifactDb.transaction("experiment-snapshots", "readwrite");
                const store = transaction.objectStore("experiment-snapshots");
                const request = store.get(corruptArtifactVerifiedSnapshot.snapshotId);
                request.onsuccess = function () {
                    const record = request.result;
                    store.put({
                        ...record,
                        payload: { ...record.payload, corruptionMarker: "tampered-payload" }
                    });
                };
                transaction.oncomplete = resolve;
                transaction.onerror = function () { reject(transaction.error); };
            });
            corruptArtifactDb.close();
            const corruptArtifactRef = {
                artifactId: corruptArtifactVerifiedSnapshot.snapshotId,
                stage: "p3_measurement",
                methodId: "csi-v1",
                methodVersion: "1.0.0",
                contentHash: corruptArtifactContentHash,
                mediaType: "application/json"
            };
            const corruptArtifactCompleted = validateExperimentRunRecord({
                ...corruptArtifactRunning,
                status: "completed",
                completedAt: "2026-11-30T00:05:00.003Z",
                artifacts: [corruptArtifactRef]
            });
            let corruptArtifactPayloadRejected = false;
            try {
                await corruptArtifactRuns.save({
                    run: corruptArtifactCompleted,
                    token: corruptArtifactClaim.token,
                    now: "2026-11-30T00:05:00.003Z",
                    leaseMilliseconds: 60_000
                });
            } catch (error) {
                corruptArtifactPayloadRejected = String(error).includes("snapshot hash mismatch");
            }
            const corruptArtifactRunAfter = await corruptArtifactRuns.get(corruptArtifactQueued.runId);
            if (!corruptArtifactPayloadRejected || corruptArtifactRunAfter?.status !== "running") {
                throw new Error("Run save accepted a corrupted artifact payload or changed run state after rejection.");
            }
            corruptArtifactRuns.close();
            corruptArtifactSnapshots.close();

            const artifact = {
                artifactId: snapshot.snapshotId,
                stage: "p3_measurement",
                methodId: "csi-v1",
                methodVersion: "1.0.0",
                contentHash,
                mediaType: "application/json"
            };
            const completed = validateExperimentRunRecord({
                ...running,
                status: "completed",
                completedAt: "2026-11-30T00:00:06.000Z",
                artifacts: [artifact]
            });
            await runs.save({
                run: completed,
                token: claim.token,
                now: "2026-11-30T00:00:06.000Z",
                leaseMilliseconds: 60_000
            });
            const replay = await runs.claim({
                run: queued,
                requestHash,
                now: "2026-11-30T00:00:07.000Z",
                leaseMilliseconds: 60_000,
                token: "browser-replay-worker"
            });
            if (replay.kind !== "terminal") throw new Error("Completed run did not replay as terminal.");
            runs.close();
            secondWorker.close();
            snapshots.close();
            return {
                runId: queued.runId,
                terminalStatus: replay.run.status,
                competingWorker: competing.kind,
                concurrentInitialClaims: raceKinds,
                concurrentExpiredTakeovers: takeoverKinds,
                staleTakeoverRenewRejected,
                exactExpiryRenewRejected,
                exactExpiryTakeoverAcquired,
                clockRollbackRenewRejected,
                clockRollbackClaimRejected,
                nonCanonicalTimestampRejected,
                clockForwardRenewAccepted,
                clockRollbackAppendRejected,
                appendTransactionAbortObserved,
                rollbackSnapshotAbsent,
                rollbackWatermarkUnchanged,
                appendRetryCommitted,
                corruptArtifactPayloadRejected,
                idempotentAppendCorruptionRejected,
                requestHashConflict: requestConflict.kind,
                identicalSnapshotAppend: true,
                changedSnapshotRejected,
                staleWorkerSnapshotRejected,
                staleRenewRejected,
                staleStateWriteRejected,
                expiredLeaseRejected,
                missingFenceRejected,
                mismatchedRunIdRejected,
                uppercaseRequestHashCanonicalized,
                artifactOrderReorderingRejected,
                artifactCount: replay.run.artifacts.length
            };
        }, { databaseName, modulePath, contractsPath, snapshotPath, canonicalizationPath, hmmPath });

        await context.close();
        context = await chromium.launchPersistentContext(profileDir, { headless: true });
        const restartedPage = await context.newPage();
        await restartedPage.addInitScript({
            content: "globalThis.__name = function(target, value) { Object.defineProperty(target, 'name', { value, configurable: true }); return target; };"
        });
        await restartedPage.goto(baseUrl, { waitUntil: "domcontentloaded" });
        const restored = await restartedPage.evaluate(async (input) => {
            const [{ IndexedDbExperimentPersistence, IndexedDbExperimentRunStore },
                { validateExperimentRunRecord }, { hashExperimentSnapshotPayload }] = await Promise.all([
                import(input.modulePath),
                import(input.contractsPath),
                import(input.snapshotPath)
            ]);
            const snapshots = new IndexedDbExperimentPersistence({ databaseName: input.databaseName });
            const runs = new IndexedDbExperimentRunStore({ databaseName: input.databaseName });
            const run = await runs.get("browser-durable-run-001");
            if (!run) throw new Error("Completed durable run was not restored.");
            const {
                startedAt: _historyStartedAt,
                completedAt: _historyCompletedAt,
                ...historyRunIdentity
            } = run;
            void _historyStartedAt;
            void _historyCompletedAt;
            const historyQueued = validateExperimentRunRecord({
                ...historyRunIdentity,
                status: "queued",
                artifacts: []
            });
            const artifacts = await snapshots.listByRun("browser-durable-run-001");
            const durableSnapshot = await snapshots.get("browser-durable-run-001:p3-measurement");
            const durablePayload = durableSnapshot?.payload as {
                measurements?: { hmm?: { canonicalizationVersion?: string; adapterNote?: string } };
            } | undefined;
            const canonicalHmmRestored = durableSnapshot !== undefined &&
                durableSnapshot.contentHash === await hashExperimentSnapshotPayload(durableSnapshot.payload) &&
                durablePayload?.measurements?.hmm?.canonicalizationVersion === "categorical-hmm-state-canonicalization-v1" &&
                durablePayload?.measurements?.hmm?.adapterNote === "persist-me";

            const afterSnapshotPersisted = await runs.get("browser-interrupted-after-snapshot-002");
            if (!afterSnapshotPersisted) throw new Error("Interrupted run after snapshot was not restored.");
            const afterSnapshotIdentity = { ...afterSnapshotPersisted };
            delete afterSnapshotIdentity.startedAt;
            delete afterSnapshotIdentity.completedAt;
            const afterSnapshotQueued = validateExperimentRunRecord({
                ...afterSnapshotIdentity,
                status: "queued",
                artifacts: []
            });
            const afterSnapshotClaim = await runs.claim({
                run: afterSnapshotQueued,
                requestHash: await hashExperimentSnapshotPayload(afterSnapshotQueued),
                now: "2026-11-30T00:02:03.000Z",
                leaseMilliseconds: 60_000,
                token: "interrupted-worker-three"
            });
            if (afterSnapshotClaim.kind !== "acquired") {
                throw new Error("Run interrupted after snapshot was not recoverable after restart.");
            }
            const committedSnapshot = await snapshots.get(
                "browser-interrupted-after-snapshot-002:p3-measurement"
            );
            if (!committedSnapshot) throw new Error("Snapshot committed before crash was not restored.");
            await snapshots.append(committedSnapshot, {
                runId: committedSnapshot.runId,
                leaseToken: afterSnapshotClaim.token,
                now: "2026-11-30T00:02:03.100Z"
            });
            const recoveredAfterSnapshotRecords = await snapshots.listByRun(
                "browser-interrupted-after-snapshot-002"
            );

            const beforeSnapshotPersisted = await runs.get("browser-interrupted-before-snapshot-003");
            if (!beforeSnapshotPersisted) throw new Error("Interrupted run before snapshot was not restored.");
            const beforeSnapshotIdentity = { ...beforeSnapshotPersisted };
            delete beforeSnapshotIdentity.startedAt;
            delete beforeSnapshotIdentity.completedAt;
            const beforeSnapshotQueued = validateExperimentRunRecord({
                ...beforeSnapshotIdentity,
                status: "queued",
                artifacts: []
            });
            const beforeSnapshotClaim = await runs.claim({
                run: beforeSnapshotQueued,
                requestHash: await hashExperimentSnapshotPayload(beforeSnapshotQueued),
                now: "2026-11-30T00:03:02.000Z",
                leaseMilliseconds: 60_000,
                token: "before-snapshot-worker-two"
            });
            if (beforeSnapshotClaim.kind !== "acquired") {
                throw new Error("Run interrupted before snapshot was not recoverable after restart.");
            }
            const beforeSnapshotRecords = await snapshots.listByRun(
                "browser-interrupted-before-snapshot-003"
            );
            runs.close();
            snapshots.close();
            const { createMysticNumberLabResearchRuntime } = await import(input.runtimePath);
            const runtime = createMysticNumberLabResearchRuntime({
                persistence: { databaseName: input.databaseName }
            });
            const runHistory = await runtime.listRuns();
            const historyRun = await runtime.getRun("browser-durable-run-001");
            const historySnapshots = await runtime.listSnapshots("browser-durable-run-001");
            const firstHistoryPage = await runtime.listRuns({ limit: 1, offset: 0 });

            // Equal createdAt values are ordered by runId. Insert a newer run
            // between cursor reads and verify that the next page remains
            // anchored after the previous page rather than shifting by offset.
            const historyWriter = new IndexedDbExperimentRunStore({
                databaseName: input.databaseName
            });
            const tieCreatedAt = "2099-01-01T00:00:00.000Z";
            const tieRuns = ["browser-history-tie-a", "browser-history-tie-b"].map(runId =>
                validateExperimentRunRecord({
                    ...historyQueued,
                    runId,
                    experimentId: runId,
                    createdAt: tieCreatedAt,
                    status: "queued",
                    artifacts: []
                })
            );
            for (const [index, tieRun] of tieRuns.entries()) {
                const claim = await historyWriter.claim({
                    run: tieRun,
                    requestHash: await hashExperimentSnapshotPayload(tieRun),
                    now: "2099-01-01T00:00:00.00" + index + "Z",
                    leaseMilliseconds: 60_000,
                    token: "history-tie-worker-" + index
                });
                if (claim.kind !== "acquired") {
                    throw new Error("Could not seed equal-timestamp run-history pagination fixture.");
                }
            }
            const cursorFirstPage = await runtime.listRunsPage({ limit: 1 });
            const insertedBetweenPages = validateExperimentRunRecord({
                ...historyQueued,
                runId: "browser-history-inserted-between-pages",
                experimentId: "browser-history-inserted-between-pages",
                createdAt: "2100-01-01T00:00:00.000Z",
                status: "queued",
                artifacts: []
            });
            const insertedClaim = await historyWriter.claim({
                run: insertedBetweenPages,
                requestHash: await hashExperimentSnapshotPayload(insertedBetweenPages),
                now: "2100-01-01T00:00:00.000Z",
                leaseMilliseconds: 60_000,
                token: "history-insert-worker"
            });
            historyWriter.close();
            if (insertedClaim.kind !== "acquired") {
                throw new Error("Could not insert a newer run between cursor pagination reads.");
            }
            const cursorSecondPage = await runtime.listRunsPage({
                limit: 1,
                after: cursorFirstPage.nextCursor ?? undefined
            });
            const cursorPaginationStable =
                cursorFirstPage.runs[0]?.runId === "browser-history-tie-b" &&
                cursorSecondPage.runs[0]?.runId === "browser-history-tie-a" &&
                !cursorSecondPage.runs.some(item =>
                    item.runId === "browser-history-inserted-between-pages") &&
                cursorFirstPage.nextCursor !== null &&
                cursorSecondPage.nextCursor !== null;
            if (!cursorPaginationStable) {
                throw new Error("Cursor run-history pagination shifted after a newer insert or failed equal-timestamp ordering.");
            }
            runtime.close();

            const lazyRuntime = createMysticNumberLabResearchRuntime({
                persistence: { databaseName: input.databaseName + "-lazy" }
            });
            const lazyMissingRun = await lazyRuntime.getRun("not-created-yet");
            const lazyHistory = await lazyRuntime.listRuns();
            const lazySnapshots = await lazyRuntime.listSnapshots("not-created-yet");
            lazyRuntime.close();
            let closedRuntimeRejected = false;
            try { await lazyRuntime.listRuns(); } catch (error) {
                closedRuntimeRejected = String(error).includes("runtime is closed");
            }
            if (!closedRuntimeRejected) throw new Error("Runtime API remained usable after close.");

            const corruptDatabaseName = input.databaseName + "-corrupt";
            const corruptRuntime = createMysticNumberLabResearchRuntime({
                persistence: { databaseName: corruptDatabaseName }
            });
            const corruptRunStore = new IndexedDbExperimentRunStore({
                databaseName: corruptDatabaseName
            });
            const {
                startedAt: _completedRunStartedAt,
                completedAt: _completedRunCompletedAt,
                ...corruptRunIdentity
            } = run;
            void _completedRunStartedAt;
            void _completedRunCompletedAt;
            const corruptQueued = validateExperimentRunRecord({
                ...corruptRunIdentity,
                status: "queued",
                artifacts: []
            });
            await corruptRunStore.claim({
                run: corruptQueued,
                requestHash: await hashExperimentSnapshotPayload(corruptQueued),
                now: "2026-11-30T00:04:00.000Z",
                leaseMilliseconds: 60_000,
                token: "corrupt-test-worker"
            });
            const corruptDb = await new Promise((resolve, reject) => {
                const request = indexedDB.open(corruptDatabaseName, 2);
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            });
            await new Promise((resolve, reject) => {
                const transaction = corruptDb.transaction("experiment-runs", "readwrite");
                const store = transaction.objectStore("experiment-runs");
                const request = store.get(corruptQueued.runId);
                request.onsuccess = () => {
                    store.put({ ...request.result, requestHash: "sha256:" + "f".repeat(64) });
                };
                transaction.oncomplete = resolve;
                transaction.onerror = () => reject(transaction.error);
            });
            corruptDb.close();
            let corruptFingerprintRejected = false;
            try { await corruptRuntime.listRuns(); } catch (error) {
                corruptFingerprintRejected = String(error).includes("fingerprint mismatch");
            }
            corruptRuntime.close();
            corruptRunStore.close();
            if (!corruptFingerprintRejected) {
                throw new Error("Runtime run history did not reject a corrupted request fingerprint.");
            }

            // A matching requestHash must not let a modified persisted run
            // identity pass through the claim busy/terminal fast paths.
            const identityDatabaseName = input.databaseName + "-corrupt-identity";
            const identityRunStore = new IndexedDbExperimentRunStore({
                databaseName: identityDatabaseName
            });
            const identityQueued = validateExperimentRunRecord({
                ...corruptQueued,
                runId: "browser-corrupt-identity-009",
                experimentId: "browser-corrupt-identity"
            });
            const identityRequestHash = await hashExperimentSnapshotPayload(identityQueued);
            await identityRunStore.claim({
                run: identityQueued,
                requestHash: identityRequestHash,
                now: "2026-11-30T00:04:10.000Z",
                leaseMilliseconds: 60_000,
                token: "identity-integrity-worker"
            });
            const identityDb = await new Promise(function (resolve, reject) {
                const request = indexedDB.open(identityDatabaseName, 2);
                request.onsuccess = function () { resolve(request.result); };
                request.onerror = function () { reject(request.error); };
            });
            await new Promise(function (resolve, reject) {
                const transaction = identityDb.transaction("experiment-runs", "readwrite");
                const store = transaction.objectStore("experiment-runs");
                const request = store.get(identityQueued.runId);
                request.onsuccess = function () {
                    const record = request.result;
                    store.put({
                        ...record,
                        run: {
                            ...record.run,
                            dataset: { ...record.run.dataset, regionId: "tampered-region" }
                        }
                    });
                };
                transaction.oncomplete = resolve;
                transaction.onerror = function () { reject(transaction.error); };
            });
            identityDb.close();
            let corruptIdentityRejected = false;
            try {
                await identityRunStore.claim({
                    run: identityQueued,
                    requestHash: identityRequestHash,
                    now: "2026-11-30T00:04:10.001Z",
                    leaseMilliseconds: 60_000,
                    token: "identity-integrity-replay"
                });
            } catch (error) {
                corruptIdentityRejected = String(error).includes("identity does not match");
            }
            identityRunStore.close();
            if (!corruptIdentityRejected) {
                throw new Error("Durable claim accepted a persisted run whose immutable identity was modified.");
            }

            // Terminal history reads must reject orphan snapshots even when
            // the run record itself has no artifact references.
            const orphanDatabaseName = input.databaseName + "-history-orphan";
            const orphanPersistence = new IndexedDbExperimentPersistence({ databaseName: orphanDatabaseName });
            const orphanRunStore = new IndexedDbExperimentRunStore({ databaseName: orphanDatabaseName });
            const orphanQueued = validateExperimentRunRecord({
                ...corruptQueued,
                runId: "browser-terminal-history-orphan-010",
                experimentId: "browser-terminal-history-orphan"
            });
            const orphanRequestHash = await hashExperimentSnapshotPayload(orphanQueued);
            const orphanClaim = await orphanRunStore.claim({
                run: orphanQueued,
                requestHash: orphanRequestHash,
                now: "2026-11-30T00:04:20.000Z",
                leaseMilliseconds: 60_000,
                token: "history-orphan-worker"
            });
            if (orphanClaim.kind !== "acquired") throw new Error("History orphan run did not acquire its lease.");
            const orphanRunning = validateExperimentRunRecord({
                ...orphanQueued,
                status: "running",
                startedAt: "2026-11-30T00:04:20.001Z"
            });
            await orphanRunStore.save({
                run: orphanRunning,
                token: orphanClaim.token,
                now: "2026-11-30T00:04:20.001Z",
                leaseMilliseconds: 60_000
            });
            const orphanPayload = { stage: "history-orphan-probe", evidence: true };
            await orphanPersistence.append({
                snapshotId: orphanQueued.runId + ":orphan",
                runId: orphanQueued.runId,
                createdAt: "2026-11-30T00:04:20.002Z",
                contentHash: await hashExperimentSnapshotPayload(orphanPayload),
                payload: orphanPayload
            }, {
                runId: orphanQueued.runId,
                leaseToken: orphanClaim.token,
                now: "2026-11-30T00:04:20.002Z"
            });
            const orphanTerminal = validateExperimentRunRecord({
                ...orphanRunning,
                status: "completed",
                completedAt: "2026-11-30T00:04:20.003Z",
                artifacts: []
            });
            let orphanSaveRejected = false;
            try {
                await orphanRunStore.save({
                    run: orphanTerminal,
                    token: orphanClaim.token,
                    now: "2026-11-30T00:04:20.003Z",
                    leaseMilliseconds: 60_000
                });
            } catch (error) {
                orphanSaveRejected = String(error).includes("Terminal run history");
            }
            if (!orphanSaveRejected) {
                throw new Error("Durable run store accepted a terminal transition with an orphan snapshot.");
            }
            // Inject a malformed terminal row directly after proving the public
            // save API rejects it, so getRun/listRuns read guards remain covered.
            const orphanDb = await new Promise<IDBDatabase>((resolve, reject) => {
                const request = indexedDB.open(orphanDatabaseName, 2);
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            });
            await new Promise<void>((resolve, reject) => {
                const transaction = orphanDb.transaction("experiment-runs", "readwrite");
                const store = transaction.objectStore("experiment-runs");
                const request = store.get(orphanQueued.runId);
                request.onsuccess = () => {
                    if (!request.result) {
                        transaction.abort();
                        reject(new Error("Orphan run disappeared before corruption injection."));
                        return;
                    }
                    store.put({
                        ...request.result,
                        run: orphanTerminal,
                        leaseToken: null,
                        leaseExpiresAt: 0
                    });
                };
                transaction.oncomplete = () => resolve();
                transaction.onabort = () => reject(transaction.error ?? new Error("Orphan corruption injection aborted."));
                transaction.onerror = () => reject(transaction.error ?? new Error("Orphan corruption injection failed."));
            });
            orphanDb.close();
            let orphanGetRejected = false;
            try {
                await orphanRunStore.get(orphanQueued.runId);
            } catch (error) {
                orphanGetRejected = String(error).includes("Terminal run history");
            }
            let orphanHistoryRejected = false;
            try {
                await orphanPersistence.listRuns();
            } catch (error) {
                orphanHistoryRejected = String(error).includes("Terminal run history");
            }
            orphanRunStore.close();
            orphanPersistence.close();
            if (!orphanGetRejected || !orphanHistoryRejected) {
                throw new Error("Terminal getRun/listRuns accepted a history record with an orphan snapshot.");
            }

            // Deterministically hold history fingerprint verification after the
            // readonly run-row transaction has completed. A separate writer
            // commits the terminal transition before verification is released;
            // the page must still return the running row it already read.
            const pointInTimeDatabaseName = input.databaseName + "-history-point-in-time";
            const pointInTimeRuntime = createMysticNumberLabResearchRuntime({
                persistence: { databaseName: pointInTimeDatabaseName }
            });
            const pointInTimeWriter = new IndexedDbExperimentRunStore({
                databaseName: pointInTimeDatabaseName
            });
            const pointInTimeQueued = validateExperimentRunRecord({
                ...historyQueued,
                runId: "browser-history-point-in-time",
                experimentId: "browser-history-point-in-time",
                createdAt: "2201-01-01T00:00:00.000Z",
                status: "queued",
                artifacts: []
            });
            const pointInTimeClaim = await pointInTimeWriter.claim({
                run: pointInTimeQueued,
                requestHash: await hashExperimentSnapshotPayload(pointInTimeQueued),
                now: "2201-01-01T00:00:00.001Z",
                leaseMilliseconds: 60_000,
                token: "history-point-in-time-worker"
            });
            if (pointInTimeClaim.kind !== "acquired") {
                throw new Error("Point-in-time history fixture did not acquire its lease.");
            }
            const pointInTimeRunning = validateExperimentRunRecord({
                ...pointInTimeQueued,
                status: "running",
                startedAt: "2201-01-01T00:00:00.002Z"
            });
            await pointInTimeWriter.save({
                run: pointInTimeRunning,
                token: pointInTimeClaim.token,
                now: "2201-01-01T00:00:00.002Z",
                leaseMilliseconds: 60_000
            });
            const subtle = globalThis.crypto.subtle;
            const originalDigest = subtle.digest.bind(subtle);
            let releaseHistoryDigest!: () => void;
            let signalHistoryDigest!: () => void;
            const historyDigestStarted = new Promise<void>(resolve => {
                signalHistoryDigest = resolve;
            });
            const historyDigestGate = new Promise<void>(resolve => {
                releaseHistoryDigest = resolve;
            });
            let gatedFirstDigest = false;
            Object.defineProperty(subtle, "digest", {
                configurable: true,
                value: async (algorithm: AlgorithmIdentifier, data: BufferSource) => {
                    if (!gatedFirstDigest) {
                        gatedFirstDigest = true;
                        signalHistoryDigest();
                        await historyDigestGate;
                    }
                    return originalDigest(algorithm, data);
                }
            });
            let pointInTimePage: Awaited<ReturnType<typeof pointInTimeRuntime.listRunsPage>>;
            try {
                const pagePromise = pointInTimeRuntime.listRunsPage({ limit: 1 });
                await historyDigestStarted;
                const pointInTimeCompleted = validateExperimentRunRecord({
                    ...pointInTimeRunning,
                    status: "completed",
                    completedAt: "2201-01-01T00:00:00.003Z",
                    artifacts: []
                });
                await pointInTimeWriter.save({
                    run: pointInTimeCompleted,
                    token: pointInTimeClaim.token,
                    now: "2201-01-01T00:00:00.003Z",
                    leaseMilliseconds: 60_000
                });
                releaseHistoryDigest();
                pointInTimePage = await pagePromise;
            } finally {
                releaseHistoryDigest();
                delete (subtle as SubtleCrypto & { digest?: SubtleCrypto["digest"] }).digest;
            }
            const pointInTimeStored = await pointInTimeRuntime.getRun(pointInTimeQueued.runId);
            const historyPagePointInTimeStable =
                pointInTimePage!.runs[0]?.runId === pointInTimeQueued.runId &&
                pointInTimePage!.runs[0]?.status === "running" &&
                pointInTimeStored?.status === "completed";
            pointInTimeWriter.close();
            pointInTimeRuntime.close();
            if (!historyPagePointInTimeStable) {
                throw new Error("History page did not preserve the run status observed by its readonly transaction.");
            }

            // Race an append against a terminal transition. IndexedDB serializes
            // their overlapping read/write transactions: either the append
            // commits and terminalization rejects the orphan snapshot, or the
            // terminal row commits and the append is fenced out. Both succeeding
            // would expose an impossible half-old/half-new terminal history.
            const terminalRaceDatabaseName = input.databaseName + "-terminal-snapshot-race";
            const terminalRacePersistence = new IndexedDbExperimentPersistence({
                databaseName: terminalRaceDatabaseName
            });
            const terminalRaceStore = new IndexedDbExperimentRunStore({
                databaseName: terminalRaceDatabaseName
            });
            const terminalRaceQueued = validateExperimentRunRecord({
                ...historyQueued,
                runId: "browser-terminal-snapshot-race",
                experimentId: "browser-terminal-snapshot-race",
                createdAt: "2301-01-01T00:00:00.000Z",
                status: "queued",
                artifacts: []
            });
            const terminalRaceClaim = await terminalRaceStore.claim({
                run: terminalRaceQueued,
                requestHash: await hashExperimentSnapshotPayload(terminalRaceQueued),
                now: "2301-01-01T00:00:00.001Z",
                leaseMilliseconds: 60_000,
                token: "terminal-snapshot-race-worker"
            });
            if (terminalRaceClaim.kind !== "acquired") {
                throw new Error("Terminal/snapshot race fixture did not acquire its lease.");
            }
            const terminalRaceRunning = validateExperimentRunRecord({
                ...terminalRaceQueued,
                status: "running",
                startedAt: "2301-01-01T00:00:00.002Z"
            });
            await terminalRaceStore.save({
                run: terminalRaceRunning,
                token: terminalRaceClaim.token,
                now: "2301-01-01T00:00:00.002Z",
                leaseMilliseconds: 60_000
            });
            const terminalRacePayload = { stage: "terminal-snapshot-race", evidence: true };
            const terminalRaceSnapshot = {
                snapshotId: terminalRaceQueued.runId + ":race",
                runId: terminalRaceQueued.runId,
                createdAt: "2301-01-01T00:00:00.003Z",
                contentHash: await hashExperimentSnapshotPayload(terminalRacePayload),
                payload: terminalRacePayload
            };
            const terminalRaceCompleted = validateExperimentRunRecord({
                ...terminalRaceRunning,
                status: "completed",
                completedAt: "2301-01-01T00:00:00.003Z",
                artifacts: []
            });
            const terminalRaceResults = await Promise.allSettled([
                terminalRacePersistence.append(terminalRaceSnapshot, {
                    runId: terminalRaceQueued.runId,
                    leaseToken: terminalRaceClaim.token,
                    now: "2301-01-01T00:00:00.003Z"
                }),
                terminalRaceStore.save({
                    run: terminalRaceCompleted,
                    token: terminalRaceClaim.token,
                    now: "2301-01-01T00:00:00.003Z",
                    leaseMilliseconds: 60_000
                })
            ]);
            const terminalRaceStored = await terminalRaceStore.get(terminalRaceQueued.runId);
            const terminalRaceSnapshots = await terminalRacePersistence.listByRun(terminalRaceQueued.runId);
            const terminalSnapshotRaceAtomic =
                terminalRaceResults.filter(result => result.status === "fulfilled").length === 1 &&
                (terminalRaceStored?.status === "completed"
                    ? terminalRaceSnapshots.length === 0
                    : terminalRaceStored?.status === "running" && terminalRaceSnapshots.length === 1);
            terminalRaceStore.close();
            terminalRacePersistence.close();
            if (!terminalSnapshotRaceAtomic) {
                throw new Error("Concurrent terminal transition and snapshot append exposed an inconsistent run/snapshot pair.");
            }

            const upgradeDatabaseName = input.databaseName + "-versionchange";
            const upgradeRuntime = createMysticNumberLabResearchRuntime({
                persistence: { databaseName: upgradeDatabaseName }
            });
            await upgradeRuntime.listRuns();
            await upgradeRuntime.getRun("missing");
            const versionchangeUpgradeSucceeded = await new Promise((resolve, reject) => {
                const request = indexedDB.open(upgradeDatabaseName, 3);
                request.onblocked = () => reject(new Error("Runtime connections blocked the schema version upgrade."));
                request.onsuccess = () => {
                    request.result.close();
                    resolve(true);
                };
                request.onerror = () => reject(request.error);
            });
            upgradeRuntime.close();
            if (!versionchangeUpgradeSucceeded) {
                throw new Error("IndexedDB versionchange did not close runtime connections.");
            }
            return {
                status: run?.status ?? null,
                runHistoryCount: runHistory.length,
                firstHistoryPageCount: firstHistoryPage.length,
                cursorPaginationStable,
                historyPagePointInTimeStable,
                terminalSnapshotRaceAtomic,
                cursorFirstRunId: cursorFirstPage.runs[0]?.runId ?? null,
                cursorSecondRunId: cursorSecondPage.runs[0]?.runId ?? null,
                historyContainsCompletedRun: historyRun?.status === "completed" &&
                    runHistory.some(item => item.runId === "browser-durable-run-001"),
                runtimeSnapshotCount: historySnapshots.length,
                lazyReadBeforeExecute: lazyMissingRun === undefined && lazyHistory.length === 0 &&
                    lazySnapshots.length === 0,
                closedRuntimeRejected,
                corruptFingerprintRejected,
                corruptIdentityRejected,
                orphanSaveRejected,
                orphanGetRejected,
                orphanHistoryRejected,
                versionchangeUpgradeSucceeded,
                snapshotCount: artifacts.length,
                canonicalHmmRestored,
                snapshotHashVerified: artifacts.length === 1,
                recoveredAfterSnapshotLease: afterSnapshotClaim.kind,
                recoveredSnapshotCount: recoveredAfterSnapshotRecords.length,
                recoveredBeforeSnapshotLease: beforeSnapshotClaim.kind,
                beforeSnapshotCount: beforeSnapshotRecords.length
            };
        }, { databaseName, modulePath, contractsPath, snapshotPath, runtimePath });

        if (restored.status !== "completed" || restored.snapshotCount !== 1 ||
            restored.runHistoryCount < 3 || restored.firstHistoryPageCount !== 1 ||
            !restored.cursorPaginationStable ||
            !restored.historyPagePointInTimeStable || !restored.terminalSnapshotRaceAtomic ||
            !restored.historyContainsCompletedRun || restored.runtimeSnapshotCount !== 1 ||
            !restored.lazyReadBeforeExecute || !restored.closedRuntimeRejected ||
            !restored.corruptFingerprintRejected || !restored.corruptIdentityRejected ||
            !restored.orphanSaveRejected || !restored.orphanGetRejected || !restored.orphanHistoryRejected ||
            !result.corruptArtifactPayloadRejected || !result.idempotentAppendCorruptionRejected ||
            !result.uppercaseRequestHashCanonicalized || !result.artifactOrderReorderingRejected ||
            !restored.versionchangeUpgradeSucceeded ||
            !restored.snapshotHashVerified || !restored.canonicalHmmRestored ||
            restored.recoveredAfterSnapshotLease !== "acquired" ||
            restored.recoveredSnapshotCount !== 1 || restored.recoveredBeforeSnapshotLease !== "acquired" ||
            restored.beforeSnapshotCount !== 0) {
            throw new Error(`Browser restart did not restore the committed run and snapshot: ${JSON.stringify(restored)}`);
        }
        console.log("MYSTIC_NUMBER_LAB_DURABLE_RUN_BROWSER=PASS");
        console.log(JSON.stringify({ ...result, processRestart: restored, databaseName }, null, 2));
    } finally {
        if (context) await context.close();
        await server.close();
        await rm(profileDir, { recursive: true, force: true });
    }
}

main().catch(error => {
    console.error("MYSTIC_NUMBER_LAB_DURABLE_RUN_BROWSER=FAIL");
    console.error(error);
    process.exitCode = 1;
});
