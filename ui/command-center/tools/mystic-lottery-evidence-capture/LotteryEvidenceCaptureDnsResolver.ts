import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import {
  isPublicLotteryEvidenceCaptureIp,
  validateLotteryEvidenceCaptureHttpsUrl,
  validateLotteryEvidenceCaptureResolvedAddresses,
} from "./LotteryEvidenceCaptureNetworkPolicy.js";

export interface LotteryEvidenceCaptureDnsAnswer {
  readonly address: string;
  readonly family: number;
}

export type LotteryEvidenceCaptureDnsLookup = (
  hostname: string,
) => Promise<readonly LotteryEvidenceCaptureDnsAnswer[]>;

export interface LotteryEvidenceCaptureResolvedDestination {
  /** Original URL hostname; retain it for TLS certificate verification and SNI. */
  readonly hostname: string;
  readonly port: 443;
  /** All vetted DNS answers, retained for audit and deterministic connection pinning. */
  readonly addresses: readonly LotteryEvidenceCaptureDnsAnswer[];
  /** The exact address the socket must connect to; never resolve hostname again. */
  readonly pinnedAddress: string;
  readonly family: 4 | 6;
  /** TLS servername must remain the original DNS hostname, not pinnedAddress. */
  /** Undefined for IP literals: TLS SNI is for DNS names, while certificate checks still use the IP. */
  readonly tlsServername?: string;
}

const systemDnsLookup: LotteryEvidenceCaptureDnsLookup = async hostname =>
  lookup(hostname, { all: true, verbatim: true });

/**
 * Resolve and validate a single HTTPS destination.
 *
 * The returned pinnedAddress is the only address a later socket may connect to.
 * A transport must not pass hostname to a second resolver or silently retry against
 * a newly resolved address. TLS verification/SNI must still use tlsServername.
 */
export async function resolveLotteryEvidenceCaptureDestination(
  rawUrl: string,
  dnsLookup: LotteryEvidenceCaptureDnsLookup = systemDnsLookup,
): Promise<LotteryEvidenceCaptureResolvedDestination> {
  const urlPolicy = validateLotteryEvidenceCaptureHttpsUrl(rawUrl);
  if (urlPolicy.valid === false) {
    throw new Error("Evidence destination rejected: " + urlPolicy.reason);
  }

  const url = new URL(rawUrl);
  const hostname = url.hostname.replace(/^\[|\]$/g, "").toLowerCase().replace(/\.$/, "");
  const literalFamily = isIP(hostname);

  let answers: readonly LotteryEvidenceCaptureDnsAnswer[];
  if (literalFamily !== 0) {
    answers = [{ address: hostname, family: literalFamily }];
  } else {
    try {
      answers = await dnsLookup(hostname);
    } catch {
      throw new Error("Evidence destination DNS resolution failed");
    }
  }

  const addressPolicy = validateLotteryEvidenceCaptureResolvedAddresses(
    answers.map(answer => answer.address),
  );
  if (addressPolicy.valid === false) {
    throw new Error("Evidence destination DNS policy rejected: " + addressPolicy.reason);
  }

  if (answers.some(answer =>
    (answer.family !== 4 && answer.family !== 6) ||
    answer.family !== isIP(answer.address) ||
    !isPublicLotteryEvidenceCaptureIp(answer.address)
  )) {
    throw new Error("Evidence destination DNS answer metadata is invalid");
  }

  const selected = answers[0];
  if (!selected) {
    throw new Error("Evidence destination DNS resolution returned no usable address");
  }

  const immutableAnswers = Object.freeze(
    answers.map(answer => Object.freeze({ address: answer.address, family: answer.family })),
  );

  return Object.freeze({
    hostname,
    port: 443 as const,
    addresses: immutableAnswers,
    pinnedAddress: selected.address,
    family: selected.family as 4 | 6,
    ...(literalFamily === 0 ? { tlsServername: hostname } : {}),
  });
}
