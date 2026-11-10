import { describe, expect, it, vi } from "vitest";

import type {
  BrowserRealityProofArtifact,
} from "../../../evidence/artifact/BrowserRealityProofArtifactContract";

import {
  CouncilRealityInspectionNodeHandler,
} from "../CouncilRealityInspectionNodeHandler";

describe("Council reality inspection Node handler", () => {
  it("validates operation identity and declares durable idempotent delivery", async () => {
    const operationId = "a".repeat(64);
    const artifact = { proofId: "OPERATION-BOUNDARY-TEST" } as BrowserRealityProofArtifact;
    const producer = { produce: vi.fn().mockResolvedValue(artifact) };
    const idempotencyStore = {
      execute: vi.fn(async (_id: string, produce: () => Promise<BrowserRealityProofArtifact>) => ({
        artifact: await produce(),
        replayed: false,
      })),
      getStatus: vi.fn().mockResolvedValue({ status: "NOT_FOUND" as const }),
    };
    const handler = new CouncilRealityInspectionNodeHandler(producer, { idempotencyStore });
    const headers = new Map<string, string>();
    const response = {
      statusCode: 0,
      body: "",
      setHeader(name: string, value: string) { headers.set(name.toLowerCase(), value); },
      end(value: string) { this.body = value; },
    };

    await handler.handleHttp({
      method: "POST",
      headers: { "x-council-operation-id": operationId },
    }, response);

    expect(producer.produce).toHaveBeenCalledWith(operationId);
    expect(response.statusCode).toBe(200);
    expect(headers.get("x-council-operation-id")).toBe(operationId);
    expect(headers.get("x-council-operation-mode")).toBe("DURABLE_IDEMPOTENT");
    expect(headers.get("x-council-operation-replayed")).toBe("false");
    expect(idempotencyStore.execute).toHaveBeenCalledWith(operationId, expect.any(Function));
    expect(JSON.parse(response.body)).toEqual(artifact);
  });

  it("fails closed before capture when durable idempotency storage is not configured", async () => {
    const producer = { produce: vi.fn().mockResolvedValue({} as BrowserRealityProofArtifact) };
    const handler = new CouncilRealityInspectionNodeHandler(producer);
    const response = {
      statusCode: 0,
      body: "",
      setHeader() {},
      end(value: string) { this.body = value; },
    };

    await handler.handleHttp({
      method: "POST",
      headers: { "x-council-operation-id": "a".repeat(64) },
    }, response);

    expect(response.statusCode).toBe(503);
    expect(producer.produce).not.toHaveBeenCalled();
    expect(JSON.parse(response.body).error).toBe(
      "COUNCIL_REALITY_IDEMPOTENCY_STORE_UNAVAILABLE",
    );
  });

  it("rejects malformed operation identity before starting browser capture", async () => {
    const producer = { produce: vi.fn().mockResolvedValue({} as BrowserRealityProofArtifact) };
    const handler = new CouncilRealityInspectionNodeHandler(producer);
    const response = {
      statusCode: 0,
      body: "",
      setHeader() {},
      end(value: string) { this.body = value; },
    };

    await handler.handleHttp({
      method: "POST",
      headers: { "x-council-operation-id": "not-a-sha256" },
    }, response);

    expect(response.statusCode).toBe(400);
    expect(producer.produce).not.toHaveBeenCalled();
  });

  it("produces browser reality evidence through the injected producer", async () => {
    const artifact: BrowserRealityProofArtifact = {
      kind: "BROWSER_REALITY_PROOF_ARTIFACT",
      version: "1.0",
      proofId: "NODE-BOUNDARY-TEST",
      valid: true,
      source: "REAL_BROWSER_SCREENSHOT",
      url: "http://localhost:5173/",
      title: "command-center",
      capturedAt: "2026-09-17T00:00:00.000Z",
      content: {
        visibleText: "MysticOS",
        headings: [],
        counts: {
          headings: 0,
          interactive: 0,
          totalElements: 0,
        },
      },
      viewport: {
        width: 1280,
        height: 720,
      },
      realityState: "OBSERVED",
      confidence: "HIGH",
      signals: [],
      proof: {
        screenshotPresent: true,
        pngSignatureValid: true,
        viewportValid: true,
        browserRealityReachable: true,
        evidenceAccepted: true,
      },
    };

    const producer = {
      produce: vi.fn().mockResolvedValue(artifact),
    };

    const handler =
      new CouncilRealityInspectionNodeHandler(
        producer,
      );

    const result =
      await handler.handle();

    expect(result).toEqual(artifact);
    expect(producer.produce).toHaveBeenCalledTimes(1);
  });
});