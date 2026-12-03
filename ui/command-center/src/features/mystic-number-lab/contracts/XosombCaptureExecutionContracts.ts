import type { XosombAuthorizedCaptureManifest, XosombAuthorizedCaptureRequest } from "./XosombAuthorizedCaptureContracts";

/**
 * The transport MUST manually follow redirects, invoke authorizeRedirect before
 * every hop, resolve DNS for every hop, reject the entire answer set if any IP
 * is non-public, pin the validated address for the connection (DNS-rebinding
 * protection), and enforce timeout/byte limits while streaming.
 *
 * The adapter supplies policy and verifies the returned receipt, but cannot
 * make an unsafe transport implementation safe by itself.
 */
export interface XosombCaptureTransportPolicy {
    readonly maxResponseBytes: number;
    readonly maxRedirects: number;
    readonly timeoutMs: number;
    readonly allowedOrigin: string;
    readonly authorizeRedirect: (destinationUrl: string) => boolean;
}

export interface XosombCaptureHttpResponse {
    readonly status: number;
    /** Exact response entity bytes; do not decode, normalize, or re-encode. */
    readonly body: Uint8Array;
    readonly headers: Readonly<Record<string, string | undefined>>;
    /** Ordered redirect destinations, excluding the original request URL. */
    readonly redirectChain: readonly string[];
    readonly finalUrl: string;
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
    readonly transport: XosombCaptureTransport;
    readonly store: XosombCaptureImmutableStore;
    readonly maxResponseBytes: number;
    readonly maxRedirects: number;
    readonly timeoutMs: number;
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
