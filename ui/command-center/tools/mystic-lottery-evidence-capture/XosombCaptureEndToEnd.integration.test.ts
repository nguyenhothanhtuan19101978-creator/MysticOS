import { createHash } from "node:crypto";
import {
  createServer,
  request as httpsRequest,
  type RequestOptions,
} from "node:https";
import type { AddressInfo } from "node:net";
import type { TLSSocket } from "node:tls";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LotterySourceEvidenceRecord } from "../../src/features/mystic-number-lab/contracts/LotterySourceEvidenceContracts.js";
import type { LotterySourceRegistryEntry } from "../../src/features/mystic-number-lab/contracts/LotterySourceRegistryContracts.js";
import type { XosombCaptureAuthorization } from "../../src/features/mystic-number-lab/contracts/XosombCaptureAuthorizationContracts.js";
import type { XosombCaptureImmutableStore } from "../../src/features/mystic-number-lab/contracts/XosombCaptureExecutionContracts.js";
import { createXosombAuthorizedCaptureRequest } from "../../src/features/mystic-number-lab/ingestion/xosomb/createXosombAuthorizedCaptureRequest.js";
import { XosombCaptureExecutionAdapter } from "../../src/features/mystic-number-lab/ingestion/xosomb/XosombCaptureExecutionAdapter.js";
import {
  requestLotteryEvidenceCapturePinnedHttpsHop,
  type LotteryEvidenceCaptureHttpsHop,
} from "./LotteryEvidenceCaptureHttpsTransport.js";
import {
  TEST_TLS_CERTIFICATE,
  TEST_TLS_PRIVATE_KEY,
} from "./LotteryEvidenceCaptureTestTlsFixtures.js";
import { XosombLotteryEvidenceCaptureHttpsTransport } from "./XosombLotteryEvidenceCaptureHttpsTransport.js";
import { openLotteryEvidenceCaptureAttemptLedgerTestHost } from "./LotteryEvidenceCaptureAttemptLedgerTestSupport.js";

const hostname = "issuer-one.example.vn";
const origin = "https://" + hostname;
const sourceUrl = origin + "/results/xsmb/2026-12-02";
const responseBytes = new TextEncoder().encode(
  "<html><h1>Synthetic XSMB integration</h1></html>",
);
const permissionHash = "sha256:" + "b".repeat(64);

const permissionEvidence: LotterySourceEvidenceRecord = {
  schemaVersion: 1,
  sourceId: "xosomb-candidate",
  sourceRecordId: "synthetic-permission-record",
  sourceVersion: "test-1",
  publisherId: "synthetic-northern-council",
  authority: "official_regional_council",
  title: "Synthetic test-only permission evidence",
  sourceUrl: origin + "/legal/synthetic-permission",
  contentHash: permissionHash,
  retrievedAt: "2026-12-01T10:00:00+07:00",
  mediaType: "application/pdf",
  language: "vi",
};

const registryEntry: LotterySourceRegistryEntry = {
  schemaVersion: 1,
  sourceId: "xosomb-candidate",
  publisherId: "synthetic-northern-council",
  authority: "official_regional_council",
  sourceFamily: "official_regional",
  canonicalUrl: origin + "/",
  upstreamSourceIds: [],
  independenceGroupId: "synthetic-northern-council-origin",
  supportedRegions: ["north"],
  supportedStationIds: [],
  accessPolicy: "public",
  reviewStatus: "approved",
  effectiveFrom: "2026-01-01",
  reviewEvidence: [
    {
      sourceId: permissionEvidence.sourceId,
      sourceRecordId: permissionEvidence.sourceRecordId,
      contentHash: permissionEvidence.contentHash,
    },
  ],
};

const authorization: XosombCaptureAuthorization = {
  schemaVersion: 1,
  authorizationId: "synthetic-xosomb-test-authorization",
  sourceId: "xosomb-candidate",
  publisherId: "synthetic-northern-council",
  canonicalOrigin: origin,
  allowedPathPrefixes: ["/results/xsmb"],
  allowedMethods: ["GET"],
  allowedMediaTypes: ["text/html"],
  purpose: "draw_result",
  permissionBasis: "written_permission",
  status: "approved",
  effectiveFrom: "2026-12-01",
  reviewedAt: "2026-12-02T09:00:00+07:00",
  reviewerId: "synthetic-test-reviewer",
  permissionEvidence: {
    sourceId: permissionEvidence.sourceId,
    sourceRecordId: permissionEvidence.sourceRecordId,
    contentHash: permissionEvidence.contentHash,
  },
};

const requestResult = createXosombAuthorizedCaptureRequest({
  authorization,
  sourceRegistryEntries: [registryEntry],
  sourceEvidenceRecords: [permissionEvidence],
  requestId: "synthetic-xosomb-e2e-request",
  requestedBy: "integration-test",
  requestedAt: "2026-12-03T09:00:00+07:00",
  drawDate: "2026-12-02",
  requestedPath: "/results/xsmb/2026-12-02",
});
if (!requestResult.valid) {
  throw new Error(
    "Synthetic integration request fixture invalid: " +
      requestResult.issues.map((issue) => issue.code).join(", "),
  );
}
const captureRequest = requestResult.value;

describe("XOSOMB end-to-end offline HTTPS capture", () => {
  let activeServer: ReturnType<typeof createServer> | undefined;
  let activeCoordinatorHost:
    | ReturnType<typeof openLotteryEvidenceCaptureAttemptLedgerTestHost>
    | undefined;
  let activeCoordinatorDirectory: string | undefined;

  afterEach(async () => {
    if (activeServer) {
      const server = activeServer;
      activeServer = undefined;
      await new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }
    activeCoordinatorHost?.close();
    activeCoordinatorHost = undefined;
    if (activeCoordinatorDirectory) {
      rmSync(activeCoordinatorDirectory, { recursive: true, force: true });
      activeCoordinatorDirectory = undefined;
    }
  });

  it("runs authorization, pinned real TLS socket, exact-byte hashing and pending immutable storage together", async () => {
    const observed: {
      host?: string;
      servername?: string;
      requests: number;
      peer?: string;
    } = { requests: 0 };
    const server = createServer(
      { key: TEST_TLS_PRIVATE_KEY, cert: TEST_TLS_CERTIFICATE },
      (incoming, outgoing) => {
        observed.requests += 1;
        observed.host = incoming.headers.host;
        const servername = (incoming.socket as TLSSocket).servername;
        observed.servername =
          typeof servername === "string" ? servername : undefined;
        outgoing.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "content-length": String(responseBytes.byteLength),
        });
        outgoing.end(Buffer.from(responseBytes));
      },
    );
    activeServer = server;

    const address = await new Promise<AddressInfo>((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", () => {
        server.removeListener("error", reject);
        const bound = server.address();
        if (!bound || typeof bound === "string") {
          reject(new Error("Loopback TLS server did not expose a TCP address"));
          return;
        }
        resolve(bound);
      });
    });

    const resolveDestination = vi.fn(async (url: string) => {
      expect(url).toBe(sourceUrl);
      return Object.freeze({
        hostname,
        port: 443 as const,
        addresses: Object.freeze([
          Object.freeze({ address: "127.0.0.1", family: 4 }),
        ]),
        pinnedAddress: "127.0.0.1",
        family: 4 as const,
        tlsServername: hostname,
      });
    });

    const requestHop: LotteryEvidenceCaptureHttpsHop = async (
      url,
      destination,
      hopPolicy,
    ) => {
      const hopResult = await requestLotteryEvidenceCapturePinnedHttpsHop(
        url,
        destination,
        hopPolicy,
        ((
          options: RequestOptions,
          callback?: (response: import("node:http").IncomingMessage) => void,
        ) =>
          httpsRequest(
            {
              ...options,
              port: String(address.port),
              ca: TEST_TLS_CERTIFICATE,
            },
            callback,
          )) as unknown as typeof httpsRequest,
      );
      observed.peer = hopResult.connectedAddress;
      return hopResult;
    };

    const transport = new XosombLotteryEvidenceCaptureHttpsTransport({
      resolveDestination,
      requestHop,
    });

    const stored: Array<{
      key: string;
      bytes: Uint8Array;
      contentHash: string;
    }> = [];
    const store: XosombCaptureImmutableStore = {
      putIfAbsent: vi.fn(async (input) => {
        stored.push({
          key: input.key,
          bytes: Uint8Array.from(input.bytes),
          contentHash: input.contentHash,
        });
        return { storageKey: input.key };
      }),
    };

    activeCoordinatorDirectory = mkdtempSync(
      join(tmpdir(), "xosomb-e2e-coordinator-"),
    );
    activeCoordinatorHost = openLotteryEvidenceCaptureAttemptLedgerTestHost(
      activeCoordinatorDirectory,
    );
    const dependency = activeCoordinatorHost.dependency;
    const policyAddresses: string[][] = [];
    const adapter = new XosombCaptureExecutionAdapter({
      dependency,
      transport,
      store,
      maxResponseBytes: 1024,
      maxRedirects: 5,
      timeoutMs: 5_000,
      validateResolvedAddresses: (addresses) => {
        policyAddresses.push([...addresses]);
        return addresses.length === 1 && addresses[0] === "127.0.0.1";
      },
      workerVersion: "xosomb-e2e-test-1",
      policyVersion: "xosomb-e2e-policy-1",
      now: () => new Date("2026-12-03T02:00:00.000Z"),
    });

    const result = await dependency.coordinator.runOperation(
      "xosomb.capture",
      () =>
        dependency.coordinator.runParticipant("capture.xosomb.direct", () =>
          adapter.execute({
            request: captureRequest,
            captureId: "synthetic-xosomb-e2e-capture",
            authorization,
            sourceRegistryEntries: [registryEntry],
            sourceEvidenceRecords: [permissionEvidence],
            asOfDate: "2026-12-03",
          }),
        ),
    );

    const digest = createHash("sha256").update(responseBytes).digest("hex");
    const expectedKey = "sha256/" + digest.slice(0, 2) + "/" + digest;

    expect(resolveDestination).toHaveBeenCalledOnce();
    expect(observed.requests).toBe(1);
    expect(observed.host).toBe(hostname);
    expect(observed.servername).toBe(hostname);
    expect(observed.peer).toBe("127.0.0.1");
    expect(policyAddresses).toEqual([
      ["127.0.0.1"],
      ["127.0.0.1"],
      ["127.0.0.1"],
    ]);

    expect(result.storageKey).toBe(expectedKey);
    expect(result.manifest).toMatchObject({
      finalUrl: sourceUrl,
      httpStatus: 200,
      mediaType: "text/html",
      contentLengthBytes: responseBytes.byteLength,
      contentHash: "sha256:" + digest,
      sourceRecordId: "sha256-" + digest,
      reviewStatus: "pending_review",
    });
    expect(stored).toHaveLength(1);
    expect(stored[0]?.key).toBe(expectedKey);
    expect(stored[0]?.contentHash).toBe("sha256:" + digest);
    expect(Array.from(stored[0]?.bytes ?? [])).toEqual(
      Array.from(responseBytes),
    );

    // The real HTTPS helper only returns after checking the actual socket peer
    // against the injected loopback pin; the trace is validated again by adapter.
  });
});
