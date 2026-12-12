import type { XosombAuthorizedCaptureManifest, XosombAuthorizedCaptureRequest } from "./XosombAuthorizedCaptureContracts";
import type { LotteryEvidenceCaptureQuiescenceCoordinatorDependency } from "../../../../tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureQuiescenceBootstrap.js";

/**
 * The transport MUST manually follow redirects, invoke authorizeRedirect before
 * every hop, call validateResolvedAddresses with the complete DNS answer set
 * for every hop, pin a validated address for the connection (DNS-rebinding
 * protection), and enforce timeout/byte limits while streaming.
 *
 * The per-hop receipt is an auditable claim, not cryptographic proof that the
 * socket was pinned. Production approval still requires a concrete transport
 * implementation plus conformance tests that observe the actual connected
 * remote address, TLS hostname verification, redirect handling and streaming
 * abort behavior. The adapter cannot make an unsafe transport safe by itself.
 */
export interface XosombCaptureTransportPolicy {
    readonly maxResponseBytes: number;
    readonly maxRedirects: number;
    readonly timeoutMs: number;
    readonly allowedOrigin: string;
    readonly authorizeRedirect: (destinationUrl: string) => boolean;
    /** Must reject the entire DNS answer set if any address is non-public or malformed. */
    readonly validateResolvedAddresses: (addresses: readonly string[]) => boolean;
}

/**
 * Per-hop connection receipt returned by the transport. This is auditable
 * evidence of the DNS answer set and the address selected for the socket.
 * A production transport must additionally pin the socket to connectedAddress
 * and preserve normal TLS certificate/hostname verification.
 */
export interface XosombCaptureTransportHopReceipt {
    /** Exact URL requested for this hop, before receiving its response. */
    readonly url: string;
    /** Complete DNS answer set observed immediately before connecting. */
    readonly resolvedAddresses: readonly string[];
    /** Numeric IP actually used by the connection; must be in resolvedAddresses. */
    readonly connectedAddress: string;
}

export interface XosombCaptureHttpResponse {
    readonly status: number;
    /** Exact response entity bytes; do not decode, normalize, or re-encode. */
    readonly body: Uint8Array;
    readonly headers: Readonly<Record<string, string | undefined>>;
    /** Ordered redirect destinations, excluding the original request URL. */
    readonly redirectChain: readonly string[];
    readonly finalUrl: string;
    /** One receipt for the initial request and each followed redirect, in order. */
    readonly transportTrace: readonly XosombCaptureTransportHopReceipt[];
}

export interface XosombCaptureTransport {
    capture(
        request: XosombAuthorizedCaptureRequest,
        policy: XosombCaptureTransportPolicy
    ): Promise<XosombCaptureHttpResponse>;
}

/**
 * putIfAbsent must atomically create an immutable object and must never replace
 * bytes or metadata already stored under the same key.
 */
export interface XosombCaptureImmutableStore {
    putIfAbsent(input: {
        readonly key: string;
        readonly bytes: Uint8Array;
        readonly contentHash: string;
        readonly manifest: XosombAuthorizedCaptureManifest;
    }): Promise<{ readonly storageKey: string }>;
}

export interface XosombCaptureExecutionAdapterOptions {
    /** Canonical coordinator shared with the owning XOSOMB Worker. */
    readonly dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency;
    readonly transport: XosombCaptureTransport;
    readonly store: XosombCaptureImmutableStore;
    readonly maxResponseBytes: number;
    readonly maxRedirects: number;
    readonly timeoutMs: number;
    /** Wire this to validateLotteryEvidenceCaptureResolvedAddresses from the shared network policy. */
    readonly validateResolvedAddresses: (addresses: readonly string[]) => boolean;
    readonly workerVersion: string;
    readonly policyVersion: string;
    readonly now: () => Date;
}

export interface XosombCaptureExecutionInput {
    readonly request: unknown;
    readonly captureId: string;
    readonly authorization: unknown;
    readonly sourceRegistryEntries: readonly import("./LotterySourceRegistryContracts").LotterySourceRegistryEntry[];
    readonly sourceEvidenceRecords: readonly import("./LotterySourceEvidenceContracts").LotterySourceEvidenceRecord[];
    readonly asOfDate: string;
}

export interface XosombCaptureExecutionResult {
    readonly manifest: XosombAuthorizedCaptureManifest;
    readonly storageKey: string;
}

export class XosombCaptureExecutionError extends Error {
    readonly code: string;

    constructor(code: string, message: string) {
        super(message);
        this.name = "XosombCaptureExecutionError";
        this.code = code;
    }
}
