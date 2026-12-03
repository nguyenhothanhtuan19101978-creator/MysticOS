import { request as httpsRequest, type RequestOptions } from "node:https";
import { isIP } from "node:net";
import type { IncomingHttpHeaders } from "node:http";
import {
  resolveLotteryEvidenceCaptureDestination,
  type LotteryEvidenceCaptureDnsLookup,
  type LotteryEvidenceCaptureResolvedDestination,
} from "./LotteryEvidenceCaptureDnsResolver.js";
import type {
  LotteryEvidenceCaptureHttpResponse,
  LotteryEvidenceCaptureTransport,
} from "./LotteryEvidenceCaptureWorker.js";

export interface LotteryEvidenceCaptureHttpsHopResult {
  readonly status: number;
  readonly headers: Readonly<Record<string, string | undefined>>;
  readonly body: Uint8Array;
  /** Actual peer address observed from the established TLS socket. */
  readonly connectedAddress: string;
  readonly location?: string;
}

export interface LotteryEvidenceCaptureHttpsTransportPolicy {
  readonly maxResponseBytes: number;
  readonly maxRedirects: number;
  readonly timeoutMs: number;
  readonly allowedHosts?: readonly string[];
}

export type LotteryEvidenceCaptureHttpsHop = (
  url: URL,
  destination: LotteryEvidenceCaptureResolvedDestination,
  policy: LotteryEvidenceCaptureHttpsTransportPolicy,
) => Promise<LotteryEvidenceCaptureHttpsHopResult>;

export interface LotteryEvidenceCaptureHttpsTransportOptions {
  readonly dnsLookup?: LotteryEvidenceCaptureDnsLookup;
  /** Injectable for deterministic tests; production defaults to a pinned-IP HTTPS socket. */
  readonly requestHop?: LotteryEvidenceCaptureHttpsHop;
}

function normalizedHeaders(headers: IncomingHttpHeaders): Record<string, string | undefined> {
  const result: Record<string, string | undefined> = {};
  for (const [name, value] of Object.entries(headers)) {
    result[name.toLowerCase()] = Array.isArray(value) ? value.join(", ") : value;
  }
  return result;
}

/**
 * Makes one HTTPS request. The URL hostname remains the TLS identity and Host header,
 * while the custom lookup callback can return only the previously validated pinned IP.
 * Certificate verification remains Node's default; rejectUnauthorized is never disabled.
 */
export function requestLotteryEvidenceCapturePinnedHttpsHop(
  url: URL,
  destination: LotteryEvidenceCaptureResolvedDestination,
  policy: LotteryEvidenceCaptureHttpsTransportPolicy,
): Promise<LotteryEvidenceCaptureHttpsHopResult>;
export function requestLotteryEvidenceCapturePinnedHttpsHop(
  url: URL,
  destination: LotteryEvidenceCaptureResolvedDestination,
  policy: LotteryEvidenceCaptureHttpsTransportPolicy,
  requestImplementation: typeof httpsRequest,
): Promise<LotteryEvidenceCaptureHttpsHopResult>;
export function requestLotteryEvidenceCapturePinnedHttpsHop(
  url: URL,
  destination: LotteryEvidenceCaptureResolvedDestination,
  policy: LotteryEvidenceCaptureHttpsTransportPolicy,
  requestImplementation: typeof httpsRequest = httpsRequest,
): Promise<LotteryEvidenceCaptureHttpsHopResult> {
  return new Promise((resolve, reject) => {
    const pinnedLookup = ((
      _hostname: string,
      options: unknown,
      callback: (
        error: NodeJS.ErrnoException | null,
        address: string | Array<{ address: string; family: number }>,
        family?: number,
      ) => void,
    ) => {
      const pinnedAddress = {
        address: destination.pinnedAddress,
        family: destination.family,
      };
      // Node's multi-address connection path requests lookup({ all: true }) and
      // requires an array result. Return the same single vetted pin in either shape.
      if (typeof options === "object" && options !== null &&
          "all" in options && options.all === true) {
        callback(null, [pinnedAddress]);
        return;
      }
      callback(null, pinnedAddress.address, pinnedAddress.family);
    }) as unknown as NonNullable<RequestOptions["lookup"]>;

    const requestOptions: RequestOptions = {
      protocol: "https:",
      hostname: destination.hostname,
      port: destination.port,
      method: "GET",
      path: url.pathname + url.search,
      agent: false,
      lookup: pinnedLookup,
      ...(destination.tlsServername ? { servername: destination.tlsServername } : {}),
      headers: {
        host: url.host,
        accept: "*/*",
        "accept-encoding": "identity",
        "user-agent": "MysticOS-Lottery-Evidence-Capture/1",
        connection: "close",
      },
      signal: AbortSignal.timeout(policy.timeoutMs),
    };

    const req = requestImplementation(requestOptions, response => {
      const headers = normalizedHeaders(response.headers);
      const location = headers.location;
      const rawRemoteAddress = response.socket.remoteAddress;
      const connectedAddress = rawRemoteAddress?.startsWith("::ffff:")
        ? rawRemoteAddress.slice("::ffff:".length)
        : rawRemoteAddress;
      if (!connectedAddress || isIP(connectedAddress) === 0 || connectedAddress !== destination.pinnedAddress) {
        response.destroy();
        reject(new Error("Evidence socket peer does not match the validated pinned address"));
        return;
      }
      const chunks: Buffer[] = [];
      let totalBytes = 0;
      let settled = false;
      const fail = (error: Error) => {
        if (settled) return;
        settled = true;
        response.destroy();
        reject(error);
      };

      const declaredLength = headers["content-length"];
      if (declaredLength && /^\d+$/.test(declaredLength) &&
          Number(declaredLength) > policy.maxResponseBytes) {
        fail(new Error("Evidence response exceeded the streaming byte limit"));
        return;
      }

      response.on("data", (chunk: Buffer | string) => {
        const bytes = typeof chunk === "string" ? Buffer.from(chunk) : chunk;
        totalBytes += bytes.byteLength;
        if (totalBytes > policy.maxResponseBytes) {
          fail(new Error("Evidence response exceeded the streaming byte limit"));
          return;
        }
        chunks.push(bytes);
      });
      response.on("error", error => fail(error));
      response.on("end", () => {
        if (settled) return;
        settled = true;
        resolve({
          status: response.statusCode ?? 0,
          headers,
          body: new Uint8Array(Buffer.concat(chunks, totalBytes)),
          connectedAddress,
          ...(location ? { location } : {}),
        });
      });
    });

    req.on("error", reject);
    req.end();
  });
}

function isRedirect(status: number): boolean {
  return status === 301 || status === 302 || status === 303 || status === 307 || status === 308;
}

export class LotteryEvidenceCaptureHttpsTransport implements LotteryEvidenceCaptureTransport {
  private readonly dnsLookup?: LotteryEvidenceCaptureDnsLookup;
  private readonly requestHop: LotteryEvidenceCaptureHttpsHop;

  constructor(options: LotteryEvidenceCaptureHttpsTransportOptions = {}) {
    this.dnsLookup = options.dnsLookup;
    this.requestHop = options.requestHop ?? requestLotteryEvidenceCapturePinnedHttpsHop;
  }

  async capture(
    request: Parameters<LotteryEvidenceCaptureTransport["capture"]>[0],
    policy: LotteryEvidenceCaptureHttpsTransportPolicy,
  ): Promise<LotteryEvidenceCaptureHttpResponse> {
    if (!Number.isSafeInteger(policy.maxResponseBytes) || policy.maxResponseBytes < 1 ||
        !Number.isSafeInteger(policy.timeoutMs) || policy.timeoutMs < 1 ||
        !Number.isSafeInteger(policy.maxRedirects) || policy.maxRedirects < 0) {
      throw new Error("Evidence transport policy limits are invalid");
    }

    const deadline = Date.now() + policy.timeoutMs;
    const dnsAbortController = new AbortController();
    let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
    const deadlinePromise = new Promise<never>((_, reject) => {
      timeoutHandle = setTimeout(() => {
        dnsAbortController.abort();
        reject(new Error("Evidence transport exceeded its overall deadline"));
      }, policy.timeoutMs);
    });
    const withinDeadline = async <T>(operation: Promise<T>): Promise<T> =>
      Promise.race([operation, deadlinePromise]);
    const remainingMs = () => {
      const remaining = deadline - Date.now();
      if (remaining <= 0) throw new Error("Evidence transport exceeded its overall deadline");
      return remaining;
    };

    try {
      let currentUrl = new URL(request.sourceUrl);
      const redirectChain: string[] = [];

      for (let hop = 0; hop <= policy.maxRedirects; hop += 1) {
        if (policy.allowedHosts && !policy.allowedHosts.some(
          host => host.toLowerCase() === currentUrl.hostname.toLowerCase(),
        )) {
          throw new Error("Evidence transport destination hostname is not in the request allowlist");
        }
        // Resolve each hop once and pass that exact immutable pin to the socket adapter.
        const destination = await withinDeadline(resolveLotteryEvidenceCaptureDestination(
          currentUrl.toString(),
          this.dnsLookup,
          dnsAbortController.signal,
        ));
        const result = await withinDeadline(this.requestHop(currentUrl, destination, {
          ...policy,
          timeoutMs: remainingMs(),
        }));

        if (!isRedirect(result.status)) {
          return {
            status: result.status,
            finalUrl: currentUrl.toString(),
            redirectChain,
            headers: result.headers,
            body: result.body,
          };
        }

        if (!result.location) {
          throw new Error("Evidence redirect response is missing its Location header");
        }
        if (hop === policy.maxRedirects) {
          throw new Error("Evidence source exceeded the redirect limit");
        }

        let nextUrl: URL;
        try {
          nextUrl = new URL(result.location, currentUrl);
        } catch {
          throw new Error("Evidence redirect destination URL is invalid");
        }
        // The next loop validates URL policy before DNS and pins the next socket.
        redirectChain.push(nextUrl.toString());
        currentUrl = nextUrl;
      }

      throw new Error("Evidence source exceeded the redirect limit");
    } finally {
      if (timeoutHandle !== undefined) clearTimeout(timeoutHandle);
    }
  }
}
