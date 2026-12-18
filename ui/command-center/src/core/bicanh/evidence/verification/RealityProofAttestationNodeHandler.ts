import { timingSafeEqual } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { RealityProofAttestationService } from "./RealityProofAttestationService.js";
import { MAX_REALITY_PROOF_PNG_BYTES } from "./RealityProofAttestation.js";

const MAX_REQUEST_BYTES = 8 * 1024;
const MAX_RESPONSE_BYTES =
  Math.ceil(MAX_REALITY_PROOF_PNG_BYTES / 3) * 4 + 1024 * 1024;

export class RealityProofAttestationNodeHandler {
  private readonly service: RealityProofAttestationService;
  private readonly accessToken: string;

  constructor(service: RealityProofAttestationService, accessToken: string) {
    this.service = service;
    this.accessToken = accessToken;
    if (accessToken.length < 32) {
      throw new Error(
        "Reality Proof handler access token must be at least 32 characters",
      );
    }
  }

  async handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Vary", "Authorization");

    if (!this.isAuthorized(req.headers.authorization)) {
      this.respond(res, 401, { error: "Unauthorized" });
      return;
    }

    if (req.method !== "POST") {
      this.respond(res, 405, { error: "Method Not Allowed" });
      return;
    }

    if (req.url === "/challenge") {
      try {
        this.respond(res, 201, await this.service.issueChallenge());
      } catch {
        this.respond(res, 503, {
          error: "Reality Proof challenge issuance failed",
        });
      }
      return;
    }

    if (req.url === "/attest") {
      let body: unknown;
      try {
        body = await this.readJson(req);
      } catch {
        this.respond(res, 400, {
          error: "Malformed or oversized JSON request",
        });
        return;
      }

      if (
        typeof body !== "object" ||
        body === null ||
        typeof (body as { nonce?: unknown }).nonce !== "string"
      ) {
        this.respond(res, 400, { error: "A challenge nonce is required" });
        return;
      }

      try {
        const result = await this.service.captureAndAttest(
          (body as { nonce: string }).nonce,
        );
        this.respond(res, 200, result);
      } catch {
        // Do not disclose private-key details, target internals, or stack traces.
        this.respond(res, 403, { error: "Reality Proof attestation rejected" });
      }
      return;
    }

    this.respond(res, 404, { error: "Not Found" });
  }

  private isAuthorized(header: string | undefined): boolean {
    if (!header?.startsWith("Bearer ")) return false;
    const supplied = Buffer.from(header.slice(7), "utf8");
    const expected = Buffer.from(this.accessToken, "utf8");
    return (
      supplied.length === expected.length && timingSafeEqual(supplied, expected)
    );
  }

  private async readJson(req: IncomingMessage): Promise<unknown> {
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of req) {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      size += buffer.byteLength;
      if (size > MAX_REQUEST_BYTES) {
        throw new Error("Request body too large");
      }
      chunks.push(buffer);
    }
    return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
  }

  private respond(res: ServerResponse, status: number, body: unknown): void {
    let serialized = JSON.stringify(body) ?? "null";
    if (Buffer.byteLength(serialized, "utf8") > MAX_RESPONSE_BYTES) {
      status = 500;
      serialized = JSON.stringify({
        error: "Reality Proof attestation response exceeded the size limit",
      });
    }

    res.statusCode = status;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader(
      "Content-Length",
      String(Buffer.byteLength(serialized, "utf8")),
    );
    res.end(serialized);
  }
}
