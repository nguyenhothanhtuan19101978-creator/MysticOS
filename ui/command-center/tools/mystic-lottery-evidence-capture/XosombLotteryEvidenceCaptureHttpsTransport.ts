import type {
  XosombAuthorizedCaptureRequest,
} from "../../src/features/mystic-number-lab/contracts/XosombAuthorizedCaptureContracts.js";
import type {
  XosombCaptureHttpResponse,
  XosombCaptureTransport,
  XosombCaptureTransportPolicy,
  XosombCaptureTransportHopReceipt,
} from "../../src/features/mystic-number-lab/contracts/XosombCaptureExecutionContracts.js";
import {
  resolveLotteryEvidenceCaptureDestination,
  type LotteryEvidenceCaptureDnsLookup,
  type LotteryEvidenceCaptureResolvedDestination,
} from "./LotteryEvidenceCaptureDnsResolver.js";
import {
  requestLotteryEvidenceCapturePinnedHttpsHop,
  type LotteryEvidenceCaptureHttpsHop,
  type LotteryEvidenceCaptureHttpsHopResult,
} from "./LotteryEvidenceCaptureHttpsTransport.js";

export type XosombLotteryEvidenceCaptureDestinationResolver = (
  url: string,
  signal?: AbortSignal,
) => Promise<LotteryEvidenceCaptureResolvedDestination>;

export interface XosombLotteryEvidenceCaptureHttpsTransportOptions {
  readonly dnsLookup?: LotteryEvidenceCaptureDnsLookup;
  /** Test seam; production composition must omit this and use the shared public-IP resolver. */
  readonly resolveDestination?: XosombLotteryEvidenceCaptureDestinationResolver;
  readonly requestHop?: LotteryEvidenceCaptureHttpsHop;
}

function isRedirect(status: number): boolean {
  return status === 301 || status === 302 || status === 303 || status === 307 || status === 308;
}

function remainingMs(deadline: number): number {
  const remaining = deadline - Date.now();
  if (remaining <= 0) throw new Error("XOSOMB HTTPS capture exceeded its overall deadline");
  return remaining;
}

/**
 * XOSOMB-specific HTTPS transport. It reuses the shared DNS resolver and pinned
 * HTTPS socket helper while enforcing exact authorization before DNS on every hop.
 * The timeout is one overall capture deadline, including DNS waits and all hops.
 */
export class XosombLotteryEvidenceCaptureHttpsTransport implements XosombCaptureTransport {
  private readonly dnsLookup?: LotteryEvidenceCaptureDnsLookup;
  private readonly resolveDestination?: XosombLotteryEvidenceCaptureDestinationResolver;
  private readonly requestHop: LotteryEvidenceCaptureHttpsHop;

  constructor(options: XosombLotteryEvidenceCaptureHttpsTransportOptions = {}) {
    this.dnsLookup = options.dnsLookup;
    this.resolveDestination = options.resolveDestination;
    this.requestHop = options.requestHop ?? requestLotteryEvidenceCapturePinnedHttpsHop;
  }

  async capture(
    request: XosombAuthorizedCaptureRequest,
    policy: XosombCaptureTransportPolicy,
  ): Promise<XosombCaptureHttpResponse> {
    if (!Number.isSafeInteger(policy.maxResponseBytes) || policy.maxResponseBytes < 1 ||
        !Number.isSafeInteger(policy.maxRedirects) || policy.maxRedirects < 0 ||
        !Number.isSafeInteger(policy.timeoutMs) || policy.timeoutMs < 1 ||
        typeof policy.authorizeRedirect !== "function" ||
        typeof policy.validateResolvedAddresses !== "function") {
      throw new Error("XOSOMB HTTPS transport policy is invalid");
    }

    const startedAt = Date.now();
    const deadline = startedAt + policy.timeoutMs;
    let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
    const dnsAbortController = new AbortController();
    const deadlinePromise = new Promise<never>((_, reject) => {
      timeoutHandle = setTimeout(() => {
        dnsAbortController.abort();
        reject(new Error("XOSOMB HTTPS capture exceeded its overall deadline"));
      }, policy.timeoutMs);
    });
    const withinDeadline = async <T>(operation: Promise<T>): Promise<T> =>
      Promise.race([operation, deadlinePromise]);

    try {
      let currentUrl = new URL(request.sourceUrl);
      const redirectChain: string[] = [];
      const transportTrace: XosombCaptureTransportHopReceipt[] = [];

      for (let hop = 0; hop <= policy.maxRedirects; hop += 1) {
        remainingMs(deadline);
        const currentUrlString = currentUrl.toString();

        // Authorization is checked before DNS resolution and before opening a socket,
        // including for the initial request (not only redirect destinations).
        if (currentUrl.origin !== policy.allowedOrigin ||
            !policy.authorizeRedirect(currentUrlString)) {
          throw new Error("XOSOMB HTTPS destination is outside the authorized origin/path scope");
        }

        const destination: LotteryEvidenceCaptureResolvedDestination = await withinDeadline(
          this.resolveDestination
            ? this.resolveDestination(currentUrlString, dnsAbortController.signal)
            : resolveLotteryEvidenceCaptureDestination(
                currentUrlString,
                this.dnsLookup,
                dnsAbortController.signal,
              ),
        );
        const resolvedAddresses = destination.addresses.map(answer => answer.address);
        if (!policy.validateResolvedAddresses(resolvedAddresses)) {
          throw new Error("XOSOMB HTTPS DNS answer set was rejected by shared network policy");
        }
        const hopPolicy = {
          maxResponseBytes: policy.maxResponseBytes,
          maxRedirects: policy.maxRedirects,
          timeoutMs: remainingMs(deadline),
        };
        const result: LotteryEvidenceCaptureHttpsHopResult = await withinDeadline(
          this.requestHop(currentUrl, destination, hopPolicy),
        );
        const connectedAddress = result.connectedAddress;
        if (connectedAddress !== destination.pinnedAddress) {
          throw new Error("XOSOMB HTTPS socket peer differs from the validated pinned address");
        }
        transportTrace.push(Object.freeze({
          url: currentUrlString,
          resolvedAddresses: Object.freeze([...resolvedAddresses]),
          connectedAddress,
        }));

        if (!isRedirect(result.status)) {
          return {
            status: result.status,
            body: result.body,
            headers: result.headers,
            redirectChain: Object.freeze([...redirectChain]),
            finalUrl: currentUrlString,
            transportTrace: Object.freeze([...transportTrace]),
          };
        }

        if (!result.location) {
          throw new Error("XOSOMB HTTPS redirect response is missing its Location header");
        }
        if (hop === policy.maxRedirects) {
          throw new Error("XOSOMB HTTPS source exceeded the redirect limit");
        }
        let nextUrl: URL;
        try {
          nextUrl = new URL(result.location, currentUrl);
        } catch {
          throw new Error("XOSOMB HTTPS redirect destination is invalid");
        }
        // Validate the next destination now, before the next iteration can resolve DNS.
        if (nextUrl.origin !== policy.allowedOrigin ||
            !policy.authorizeRedirect(nextUrl.toString())) {
          throw new Error("XOSOMB HTTPS redirect is outside the authorized origin/path scope");
        }
        redirectChain.push(nextUrl.toString());
        currentUrl = nextUrl;
      }
      throw new Error("XOSOMB HTTPS source exceeded the redirect limit");
    } finally {
      if (timeoutHandle !== undefined) clearTimeout(timeoutHandle);
    }
  }
}
