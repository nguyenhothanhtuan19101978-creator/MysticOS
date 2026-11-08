import type { IncomingMessage } from "node:http";

import type {
  CouncilRealityRecoveryDecision,
} from "./CouncilRealityInspectionRecoveryAudit.js";
import {
  CouncilRealityInspectionRecoveryAudit,
} from "./CouncilRealityInspectionRecoveryAudit.js";
import type {
  CouncilRealityRecoverySessionResolver,
} from "./CouncilRealityInspectionRecoverySessionAuthorizer.js";

interface RecoveryHttpRequest extends Pick<IncomingMessage, "method" | "headers">,
AsyncIterable<Uint8Array> {}

interface RecoveryHttpResponse {
  statusCode: number;
  setHeader(name: string, value: string): void;
  end(value?: string): void;
}

interface RecoveryDecisionBody {
  operationId: string;
  decision: CouncilRealityRecoveryDecision;
  reason: string;
}

const COOKIE_NAME = "__Host-mysticos_recovery_session";
const MAX_BODY_BYTES = 8 * 1024;
const DECISIONS = new Set<CouncilRealityRecoveryDecision>([
  "CONFIRM_OUTCOME_UNKNOWN",
  "CONFIRM_COMMITTED_RESULT",
  "CLOSE_INVESTIGATION_NO_EFFECT",
]);

/**
 * Same-origin, cookie-authenticated review endpoint handler.
 *
 * It never accepts operator identity or credentials in JSON. The operator is
 * derived from the server-side session resolver. This handler is not mounted
 * by default; deployment must supply a trusted server session issuer/resolver,
 * an exact expected origin, and the append-only audit service.
 */
export class CouncilRealityInspectionRecoveryHttpHandler {
  private readonly resolver: CouncilRealityRecoverySessionResolver;
  private readonly audit: CouncilRealityInspectionRecoveryAudit;
  private readonly expectedOrigin: string;

  constructor(options: {
    resolver: CouncilRealityRecoverySessionResolver;
    audit: CouncilRealityInspectionRecoveryAudit;
    expectedOrigin: string;
  }) {
    let origin: URL;
    try {
      origin = new URL(options.expectedOrigin);
    } catch {
      throw new Error("Recovery review expected origin must be an absolute URL.");
    }
    if (
      origin.origin !== options.expectedOrigin ||
      (origin.protocol !== "https:" && origin.hostname !== "localhost" && origin.hostname !== "127.0.0.1")
    ) {
      throw new Error("Recovery review expected origin must be canonical HTTPS (or loopback HTTP).");
    }
    this.resolver = options.resolver;
    this.audit = options.audit;
    this.expectedOrigin = origin.origin;
  }

  async handle(req: RecoveryHttpRequest, res: RecoveryHttpResponse): Promise<void> {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");

    if (req.method !== "POST") {
      this.respond(res, 405, { error: "METHOD_NOT_ALLOWED" });
      return;
    }

    const originHeader = req.headers.origin;
    if (typeof originHeader !== "string" || originHeader !== this.expectedOrigin) {
      this.respond(res, 403, { error: "ORIGIN_REJECTED" });
      return;
    }
    const fetchSite = req.headers["sec-fetch-site"];
    if (fetchSite !== undefined && fetchSite !== "same-origin") {
      this.respond(res, 403, { error: "CROSS_SITE_REQUEST_REJECTED" });
      return;
    }

    const credential = this.readCookie(req.headers.cookie);
    if (!credential) {
      this.respond(res, 401, { error: "RECOVERY_SESSION_REQUIRED" });
      return;
    }

    try {
      const body = await this.readBody(req);
      if (!body) {
        this.respond(res, 400, { error: "INVALID_REQUEST_BODY" });
        return;
      }

      const context = await this.resolver.resolveSession(credential);
      if (
        !context ||
        context.identity?.type !== "FOUNDER" ||
        context.identity.verified !== true ||
        !context.identity.id
      ) {
        this.respond(res, 401, { error: "RECOVERY_SESSION_INVALID" });
        return;
      }

      const event = await this.audit.recordDecision({
        operator: {
          operatorId: context.identity.id,
          sessionCredential: credential,
        },
        operationId: body.operationId,
        decision: body.decision,
        reason: body.reason,
      });

      this.respond(res, 201, {
        recorded: true,
        event: {
          eventId: event.eventId,
          operationIdHash: event.operationIdHash,
          operatorId: event.operatorId,
          decision: event.decision,
          recordedAt: event.recordedAt,
          eventHash: event.eventHash,
        },
        note: "This records a review decision only; it does not reset, replay, or recapture an operation.",
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (message.includes("not authorized")) {
        this.respond(res, 403, { error: "RECOVERY_REVIEW_FORBIDDEN" });
      } else if (message.includes("chain head changed")) {
        this.respond(res, 409, { error: "AUDIT_CHAIN_CONFLICT_RETRY_REVIEW" });
      } else if (
        message.includes("must be a SHA-256") ||
        message.includes("operator identity") ||
        message.includes("session credential") ||
        message.includes("reason") ||
        message.includes("decision")
      ) {
        this.respond(res, 400, { error: "INVALID_RECOVERY_REVIEW" });
      } else {
        this.respond(res, 503, { error: "RECOVERY_AUDIT_UNAVAILABLE" });
      }
    }
  }

  private readCookie(cookieHeader: string | string[] | undefined): string | null {
    if (typeof cookieHeader !== "string" || cookieHeader.length > 16 * 1024) return null;
    const matches = cookieHeader.split(";").map((part) => part.trim())
      .filter((part) => part.startsWith(`${COOKIE_NAME}=`));
    if (matches.length !== 1) return null;
    const value = matches[0]!.slice(COOKIE_NAME.length + 1);
    return /^[a-f0-9]{64}$/.test(value) ? value : null;
  }

  private async readBody(req: RecoveryHttpRequest): Promise<RecoveryDecisionBody | null> {
    const contentType = req.headers["content-type"];
    if (typeof contentType !== "string" ||
        !/^application\/json(?:\s*;|$)/i.test(contentType)) return null;

    const chunks: Uint8Array[] = [];
    let total = 0;
    let oversized = false;
    for await (const chunk of req) {
      total += chunk.byteLength;
      if (total > MAX_BODY_BYTES) {
        oversized = true;
        continue;
      }
      if (!oversized) chunks.push(chunk);
    }
    if (oversized) return null;
    const raw = Buffer.concat(chunks).toString("utf8");
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return null;
    }
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return null;
    const record = parsed as Record<string, unknown>;
    const keys = Object.keys(record).sort();
    if (
      keys.length !== 3 ||
      keys[0] !== "decision" ||
      keys[1] !== "operationId" ||
      keys[2] !== "reason" ||
      typeof record.operationId !== "string" ||
      !/^[a-f0-9]{64}$/.test(record.operationId) ||
      typeof record.decision !== "string" ||
      !DECISIONS.has(record.decision as CouncilRealityRecoveryDecision) ||
      typeof record.reason !== "string" ||
      record.reason.trim().length < 8 ||
      record.reason.length > 1000
    ) return null;

    return {
      operationId: record.operationId,
      decision: record.decision as CouncilRealityRecoveryDecision,
      reason: record.reason,
    };
  }

  private respond(res: RecoveryHttpResponse, statusCode: number, body: unknown): void {
    res.statusCode = statusCode;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(body));
  }
}
