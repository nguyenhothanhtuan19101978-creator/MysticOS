import { describe, expect, it } from "vitest";
import {
  enrollmentCapabilitySha256,
} from "./enrollmentProof";
import {
  parseAndVerifyEnrollmentRequest,
} from "./enrollmentRequest";
import {
  processBootstrapEnrollment,
  processPairEnrollment,
} from "./enrollmentService";
import type {
  EnrollmentD1Database,
  EnrollmentD1Statement,
} from "./enrollmentStore";

const hubKeyId = "55555555-5555-4555-8555-555555555555";
const workspaceId = "66666666-6666-4666-8666-666666666666";
const sessionId = "22222222-2222-4222-8222-222222222222";
const code = "AQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQE";
const nonce = "AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgI";
const fixedNow = "2026-11-20T06:00:00.000Z";

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function makeSignedRequest(kind: "bootstrap" | "pair") {
  const signing = await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"],
  ) as CryptoKeyPair;
  const ecdh = await crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"],
  ) as CryptoKeyPair;
  const signingPublicJwk = await crypto.subtle.exportKey("jwk", signing.publicKey);
  const ecdhPublicJwk = await crypto.subtle.exportKey("jwk", ecdh.publicKey);
  const requestId = crypto.randomUUID();
  const signingKeyId = crypto.randomUUID();
  const ecdhKeyId = crypto.randomUUID();
  const body = kind === "bootstrap"
    ? {
        schemaVersion: 1, bootstrapCode: code, requestId, deviceLabel: "Machine 2",
        signingKeyId, signingPublicJwk, ecdhKeyId, ecdhPublicJwk,
      }
    : {
        schemaVersion: 1, pairingSessionId: sessionId, pairingCode: code,
        pairingNonce: nonce, pairingRequestId: requestId, deviceLabel: "Machine 2",
        signingKeyId, signingPublicJwk, ecdhKeyId, ecdhPublicJwk,
      };
  const proof = kind === "bootstrap"
    ? await (await import("./enrollmentProof")).canonicalizeBootstrapEnrollmentProof({
        requestId, deviceLabel: "Machine 2", bootstrapCode: code,
        signingKeyId, signingPublicJwk, ecdhKeyId, ecdhPublicJwk,
      })
    : await (await import("./enrollmentProof")).canonicalizePairEnrollmentProof({
        pairingSessionId: sessionId, pairingNonce: nonce, pairingRequestId: requestId,
        deviceLabel: "Machine 2", pairingCode: code,
        signingKeyId, signingPublicJwk, ecdhKeyId, ecdhPublicJwk,
      });
  const signature = toBase64Url(new Uint8Array(await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" }, signing.privateKey, new TextEncoder().encode(proof),
  )));
  return new Request("https://hub.invalid/v1/enrollment", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...body, proofSignature: signature }),
  });
}

function makeDatabase(expected: {
  kind: "bootstrap" | "pair";
  requestId: string;
  requestHash: string;
}) {
  const bound: unknown[][] = [];
  const prepared: string[] = [];
  let batchCalls = 0;
  const db: EnrollmentD1Database = {
    prepare(sql: string): EnrollmentD1Statement {
      prepared.push(sql);
      const statement: EnrollmentD1Statement = {
        bind(...values: unknown[]) {
          bound.push(values);
          return statement;
        },
        async first<T>() {
          if (sql.includes("SELECT workspace_id FROM device_pairing_sessions")) {
            return { workspace_id: workspaceId } as T;
          }
          return {
            request_id: expected.requestId,
            kind: expected.kind,
            request_hash: expected.requestHash,
            status: "completed",
            claim_id: "77777777-7777-4777-8777-777777777777",
            response_payload_json: JSON.stringify({ stored: true }),
            workspace_id: workspaceId,
            device_id: "88888888-8888-4888-8888-888888888888",
            signing_job_id: "99999999-9999-4999-8999-999999999999",
          } as T;
        },
      };
      return statement;
    },
    async batch() {
      batchCalls += 1;
      return [];
    },
  };
  return { db, bound, prepared, get batchCalls() { return batchCalls; } };
}

describe("verified enrollment service boundary", () => {
  it("derives bootstrap persistence values only after verifying the signed request", async () => {
    const request = await makeSignedRequest("bootstrap");
    const verified = await parseAndVerifyEnrollmentRequest(request.clone(), "bootstrap");
    const fake = makeDatabase({
      kind: "bootstrap", requestId: verified.requestId, requestHash: verified.requestHash,
    });

    const result = await processBootstrapEnrollment(fake.db, request, { hubKeyId, now: fixedNow });

    expect(result).toMatchObject({
      kind: "bootstrap", requestId: verified.requestId, requestHash: verified.requestHash,
      replayed: true,
    });
    expect(fake.batchCalls).toBe(1);
    expect(fake.bound.flat()).toContain(verified.requestHash);
    expect(fake.bound.flat()).toContain(
      await enrollmentCapabilitySha256(code, "Bootstrap capability"),
    );
    const storedPayload = fake.bound.flat().find(value => typeof value === "string" && value.includes(String.fromCharCode(34) + "hubKeyId" + String.fromCharCode(34))) as string;
    expect(storedPayload).toContain(hubKeyId);
  });

  it("derives pair hashes and workspace ownership from verified request plus D1", async () => {
    const request = await makeSignedRequest("pair");
    const verified = await parseAndVerifyEnrollmentRequest(request.clone(), "pair");
    const fake = makeDatabase({
      kind: "pair", requestId: verified.requestId, requestHash: verified.requestHash,
    });

    const result = await processPairEnrollment(fake.db, request, { hubKeyId, now: fixedNow });

    expect(result).toMatchObject({
      kind: "pair", requestId: verified.requestId, requestHash: verified.requestHash,
      workspaceId, replayed: true,
    });
    expect(fake.batchCalls).toBe(1);
    expect(fake.prepared[0]).toContain("SELECT workspace_id FROM device_pairing_sessions");
    expect(fake.bound.flat()).toContain(verified.requestHash);
    expect(fake.bound.flat()).toContain(
      await enrollmentCapabilitySha256(code, "Pairing capability"),
    );
    expect(fake.bound.flat()).toContain(
      await enrollmentCapabilitySha256(nonce, "Pairing nonce"),
    );
    const storedPayload = fake.bound.flat().find(value => typeof value === "string" && value.includes(String.fromCharCode(34) + "hubKeyId" + String.fromCharCode(34))) as string;
    expect(storedPayload).toContain(hubKeyId);
  });

  it("never reaches D1 when a signed field is modified after proof creation", async () => {
    const valid = await makeSignedRequest("bootstrap");
    const body = JSON.parse(await valid.text()) as Record<string, unknown>;
    body.deviceLabel = "Forged after signing";
    const tampered = new Request(valid.url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const fake = makeDatabase({
      kind: "bootstrap",
      requestId: crypto.randomUUID(),
      requestHash: "a".repeat(64),
    });

    await expect(processBootstrapEnrollment(fake.db, tampered, { hubKeyId, now: fixedNow }))
      .rejects.toThrow(/signature is invalid/);
    expect(fake.batchCalls).toBe(0);
  });

  it("rejects caller-supplied hashes and unknown fields before D1", async () => {
    const valid = await makeSignedRequest("bootstrap");
    const body = JSON.parse(await valid.text()) as Record<string, unknown>;
    body.requestHash = "a".repeat(64);
    const forged = new Request(valid.url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const fake = makeDatabase({
      kind: "bootstrap",
      requestId: crypto.randomUUID(),
      requestHash: "a".repeat(64),
    });

    await expect(processBootstrapEnrollment(fake.db, forged, { hubKeyId, now: fixedNow }))
      .rejects.toThrow(/exact schema/);
    expect(fake.batchCalls).toBe(0);
  });
});
