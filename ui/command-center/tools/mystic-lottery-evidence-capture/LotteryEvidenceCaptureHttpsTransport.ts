import { request as httpsRequest } from "node:https";
import type { IncomingHttpHeaders, RequestOptions } from "node:http";
import type { LookupFunction } from "node:dns";
import {
  resolveLotteryEvidenceCaptureDestination,
  type LotteryEvidenceCaptureDnsLookup,
  type LotteryEvidenceCaptureResolvedDestination,
} from "./LotteryEvidenceCaptureDnsResolver.js";
import type {
  LotteryEvidenceCaptureHttpResponse,
  LotteryEvidenceCaptureTransport,
  LotteryEvidenceCaptureTransportPolicy,
} from "./LotteryEvidenceCaptureWorker.js";

export interface LotteryEvidenceCaptureHttpsHopResult {
  readonly status: number;
  readonly headers: Readonly<Record<string, string | undefined>>;
  readonly body: Uint8Array;
  readonly location?: string;
}

export type LotteryEvidenceCaptureHttpsHop = (
  url: URL,
  destination: LotteryEvidenceCaptureResolvedDestination,
  policy: LotteryEvidenceCaptureTransportPolicy,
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
export const requestLotteryEvidenceCapturePinnedHttpsHop: LotteryEvidenceCaptureHttpsHop =
  (url, destination, policy) => new Promise((resolve, reject) => {
    const pinnedLookup = ((
      _hostname: string,
      _options: unknown,
      callback: (error: NodeJS.ErrnoException | null, address: string, family: number) => void,
    ) => callback(null, destination.pinnedAddress, destination.family)) as LookupFunction;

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

    const req = httpsRequest(requestOptions, response => {
      const headers = normalizedHeaders(response.headers);
      const location = headers.location;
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
          ...(location ? { location } : {}),
        });
      });
    });

    req.on("error", reject);
    req.end();
  });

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
    policy: LotteryEvidenceCaptureTransportPolicy,
  ): Promise<LotteryEvidenceCaptureHttpResponse> {
    if (!Number.isSafeInteger(policy.maxResponseBytes) || policy.maxResponseBytes < 1 ||
        !Number.isSafeInteger(policy.timeoutMs) || policy.timeoutMs < 1 ||
        !Number.isSafeInteger(policy.maxRedirects) || policy.maxRedirects < 0) {
      throw new Error("Evidence transport policy limits are invalid");
    }

    let currentUrl = new URL(request.sourceUrl);
    const redirectChain: string[] = [];

    for (let hop = 0; hop <= policy.maxRedirects; hop += 1) {
      const destination = await resolveLotteryEvidenceCaptureDestination(
        currentUrl.toString(),
        this.dnsLookup,
      );
      const result = await this.requestHop(currentUrl, destination, policy);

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
      // Validate HTTPS/hostname/port before the next iteration performs DNS.
      const nextDestination = await resolveLotteryEvidenceCaptureDestination(
        nextUrl.toString(),
        this.dnsLookup,
      );
      // The next iteration resolves again by design only if URL is changed between hops;
      // reuse this exact validated result to avoid DNS rebinding between validation and socket.
      redirectChain.push(nextUrl.toString());
      currentUrl = nextUrl;

      const finalHop = await this.requestHop(currentUrl, nextDestination, policy);
      if (isRedirect(finalHop.status)) {
        // Continue from this already-issued hop, preserving the one-resolution/one-connection invariant.
        if (!finalHop.location) {
          throw new Error("Evidence redirect response is missing its Location header");
        }
        if (redirectChain.length >= policy.maxRedirects) {
          throw new Error("Evidence source exceeded the redirect limit");
        }
        let followingUrl: URL;
        try {
          followingUrl = new URL(finalHop.location, currentUrl);
        } catch {
          throw new Error("Evidence redirect destination URL is invalid");
        }
        // Carry the redirect response forward without issuing a duplicate request.
        let pendingUrl = followingUrl;
        let pendingResult = finalHop;
        while (isRedirect(pendingResult.status)) {
          if (!pendingResult.location) throw new Error("Evidence redirect response is missing its Location header");
          if (redirectChain.length >= policy.maxRedirects) throw new Error("Evidence source exceeded the redirect limit");
          pendingUrl = new URL(pendingResult.location, currentUrl);
          const pinned = await resolveLotteryEvidenceCaptureDestination(pendingUrl.toString(), this.dnsLookup);
          redirectChain.push(pendingUrl.toString());
          currentUrl = pendingUrl;
          pendingResult = await this.requestHop(currentUrl, pinned, policy);
        }
        return {
          status: pendingResult.status,
          finalUrl: currentUrl.toString(),
          redirectChain,
          headers: pendingResult.headers,
          body: pendingResult.body,
        };
      }
      return {
        status: finalHop.status,
        finalUrl: currentUrl.toString(),
        redirectChain,
        headers: finalHop.headers,
        body: finalHop.body,
      };
    }

    throw new Error("Evidence source exceeded the redirect limit");
  }
}
