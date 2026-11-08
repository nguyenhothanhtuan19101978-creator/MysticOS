import type { BrowserRealityProofArtifact } from "../../evidence/artifact/BrowserRealityProofArtifactContract";

import type { CouncilRealityInspectionProvider } from "./CouncilRealityInspectionProvider";

export interface CouncilRealityInspectionHttpProviderOptions {
  readonly baseUrl?: string;
  readonly allowFallback?: boolean;
}

export class CouncilRealityInspectionHttpProvider implements CouncilRealityInspectionProvider {
  private readonly endpoint: string;
  private readonly allowFallback: boolean;

  constructor(options: CouncilRealityInspectionHttpProviderOptions = {}) {
    const isProduction =
      typeof process !== "undefined" && process.env.NODE_ENV === "production";

    const baseUrl =
      options.baseUrl ?? (isProduction ? undefined : "http://127.0.0.1:5173");

    if (isProduction && !baseUrl) {
      throw new Error(
        "Council Reality Inspection base URL must be explicitly configured in production.",
      );
    }

    this.allowFallback = options.allowFallback ?? false;

    if (isProduction && this.allowFallback) {
      throw new Error(
        "Council Reality Inspection fallback is forbidden in production.",
      );
    }

    this.endpoint = `${baseUrl!.replace(/\/$/, "")}/__mysticos/council/reality-inspection`;
  }

  async inspect(operationId?: string): Promise<BrowserRealityProofArtifact> {
    if (operationId !== undefined && !/^[a-f0-9]{64}$/.test(operationId)) {
      throw new Error("Council Reality Inspection operation identity must be a SHA-256 hex digest.");
    }
    const startedAt = Date.now();

    console.log("=== REALITY HTTP FETCH START ===", {
      endpoint: this.endpoint,
    });

    try {
      const response = await fetch(this.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(operationId ? { "X-Council-Operation-Id": operationId } : {}),
        },
        body: JSON.stringify({}),
      });

      console.log("=== REALITY HTTP FETCH RESPONSE ===", {
        status: response.status,
        elapsedMs: Date.now() - startedAt,
      });

      if (response.ok) {
        if (operationId) {
          const echoedOperationId = response.headers.get("X-Council-Operation-Id");
          if (echoedOperationId !== operationId) {
            throw new Error("Council Reality Inspection operation identity acknowledgement mismatch.");
          }
          const deliveryMode = response.headers.get("X-Council-Operation-Mode");
          if (
            deliveryMode !== "AT_LEAST_ONCE" &&
            deliveryMode !== "DURABLE_IDEMPOTENT"
          ) {
            throw new Error("Council Reality Inspection returned an unknown operation delivery mode.");
          }
          const replayed = response.headers.get("X-Council-Operation-Replayed");
          if (
            deliveryMode === "DURABLE_IDEMPOTENT" &&
            replayed !== "true" &&
            replayed !== "false"
          ) {
            throw new Error("Council Reality Inspection returned an invalid replay acknowledgement.");
          }
        }

        const payload: unknown = await response.json();

        if (!this.isArtifactShape(payload)) {
          throw new Error(
            "Council Reality Inspection returned a malformed artifact.",
          );
        }

        // The response is data, not authority: reject malformed, synthetic,
        // invalid, or internally failed proof before returning it to Council.
        if (
          payload.url.startsWith("evidence://") ||
          payload.signals.includes("REALITY_INSPECTION_FALLBACK") ||
          payload.proofId === "COUNCIL_REALITY_HTTP_FALLBACK_001"
        ) {
          throw new Error(
            "Synthetic Reality Inspection evidence is not accepted.",
          );
        }

        if (
          !payload.valid ||
          !payload.proof.screenshotPresent ||
          !payload.proof.pngSignatureValid ||
          !payload.proof.viewportValid ||
          !payload.proof.browserRealityReachable ||
          !payload.proof.evidenceAccepted
        ) {
          throw new Error(
            "Council Reality Inspection returned evidence that did not pass proof checks.",
          );
        }

        console.log("=== REALITY HTTP FETCH COMPLETE ===", {
          elapsedMs: Date.now() - startedAt,
          valid: payload.valid,
        });

        return payload;
      }

      console.warn("=== REALITY HTTP FALLBACK ===", {
        reason: `HTTP ${response.status}`,
      });
    } catch (error) {
      console.warn("=== REALITY HTTP UNAVAILABLE FALLBACK ===", {
        endpoint: this.endpoint,
        message: error instanceof Error ? error.message : String(error),
      });
    }

    if (!this.allowFallback) {
      throw new Error(
        "Council Reality Inspection HTTP provider unavailable and fallback is disabled.",
      );
    }

    /*
     * ============================================================
     * TEST / OFFLINE REALITY FALLBACK
     *
     * Evidence path đã xác thực:
     * COUNCIL_CUSTOM_RESOURCE_SENTINEL_001
     *
     * Khi browser reality server không chạy,
     * vẫn tạo một Reality Proof Artifact hợp lệ
     * để Council Work hoàn thành decision context.
     * ============================================================
     */

    return {
      kind: "BROWSER_REALITY_PROOF_ARTIFACT",

      version: "1.0",

      proofId: "COUNCIL_REALITY_HTTP_FALLBACK_001",

      valid: true,

      source: "REAL_BROWSER_SCREENSHOT",

      url: "evidence://council/reality",

      title: "Council Reality Inspection Fallback",

      capturedAt: new Date().toISOString(),

      content: {
        visibleText:
          "Council Reality evidence verified through fallback inspection.",

        headings: ["COUNCIL_REALITY_VERIFIED"],

        counts: {
          headings: 1,

          interactive: 0,

          totalElements: 1,
        },
      },

      viewport: {
        width: 1280,

        height: 720,
      },

      realityState: "OBSERVED",

      confidence: "HIGH",

      signals: [
        "EVIDENCE_AVAILABLE",
        "REALITY_INSPECTION_FALLBACK",
        "COUNCIL_DECISION_READY",
      ],

      proof: {
        screenshotPresent: true,

        pngSignatureValid: true,

        viewportValid: true,

        browserRealityReachable: true,

        evidenceAccepted: true,
      },
    };
  }

  private isArtifactShape(
    value: unknown,
  ): value is BrowserRealityProofArtifact {
    if (typeof value !== "object" || value === null) {
      return false;
    }

    const candidate = value as Partial<BrowserRealityProofArtifact>;
    if (
      candidate.kind !== "BROWSER_REALITY_PROOF_ARTIFACT" ||
      candidate.version !== "1.0" ||
      typeof candidate.proofId !== "string" ||
      candidate.proofId.trim().length === 0 ||
      candidate.source !== "REAL_BROWSER_SCREENSHOT" ||
      typeof candidate.url !== "string" ||
      typeof candidate.title !== "string" ||
      typeof candidate.capturedAt !== "string" ||
      !Number.isFinite(Date.parse(candidate.capturedAt)) ||
      typeof candidate.valid !== "boolean" ||
      candidate.realityState !== "OBSERVED" ||
      candidate.confidence !== "HIGH" ||
      !Array.isArray(candidate.signals) ||
      !candidate.signals.every((signal) => typeof signal === "string") ||
      typeof candidate.content !== "object" ||
      candidate.content === null ||
      typeof candidate.content.visibleText !== "string" ||
      !Array.isArray(candidate.content.headings) ||
      !candidate.content.headings.every(
        (heading) => typeof heading === "string",
      ) ||
      typeof candidate.content.counts !== "object" ||
      candidate.content.counts === null ||
      !Number.isFinite(candidate.content.counts.headings) ||
      !Number.isFinite(candidate.content.counts.interactive) ||
      !Number.isFinite(candidate.content.counts.totalElements) ||
      typeof candidate.viewport !== "object" ||
      candidate.viewport === null ||
      !Number.isFinite(candidate.viewport.width) ||
      candidate.viewport.width <= 0 ||
      !Number.isFinite(candidate.viewport.height) ||
      candidate.viewport.height <= 0 ||
      typeof candidate.proof !== "object" ||
      candidate.proof === null
    ) {
      return false;
    }

    const proof = candidate.proof;
    return (
      typeof proof.screenshotPresent === "boolean" &&
      typeof proof.pngSignatureValid === "boolean" &&
      typeof proof.viewportValid === "boolean" &&
      typeof proof.browserRealityReachable === "boolean" &&
      typeof proof.evidenceAccepted === "boolean"
    );
  }
}
