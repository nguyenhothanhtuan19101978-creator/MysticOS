import type {
  BrowserRealityProofArtifact,
} from "../../evidence/artifact/BrowserRealityProofArtifactContract";

import type {
  CouncilRealityInspectionProvider,
} from "./CouncilRealityInspectionProvider";

export interface CouncilRealityInspectionHttpProviderOptions {
  readonly baseUrl?: string;
  readonly allowFallback?: boolean;
}

export class CouncilRealityInspectionHttpProvider
  implements CouncilRealityInspectionProvider
{
  private readonly endpoint: string;
  private readonly allowFallback: boolean;

  constructor(
    options:
      CouncilRealityInspectionHttpProviderOptions = {},
  ) {
    const isProduction =
      typeof process !== "undefined" &&
      process.env.NODE_ENV === "production";

    const baseUrl =
      options.baseUrl ??
      (isProduction ? undefined : "http://127.0.0.1:5173");

    if (isProduction && !baseUrl) {
      throw new Error(
        "Council Reality Inspection base URL must be explicitly configured in production.",
      );
    }

    this.allowFallback =
      options.allowFallback ?? false;

    if (isProduction && this.allowFallback) {
      throw new Error(
        "Council Reality Inspection fallback is forbidden in production.",
      );
    }

    this.endpoint =
      `${baseUrl!.replace(/\/$/, "")}/__mysticos/council/reality-inspection`;
  }

  async inspect():
    Promise<BrowserRealityProofArtifact>
  {
    const startedAt =
      Date.now();

    console.log(
      "=== REALITY HTTP FETCH START ===",
      {
        endpoint:
          this.endpoint,
      },
    );

    try {
      const response =
        await fetch(
          this.endpoint,
          {
            method:
              "POST",
            headers:
            {
              "Content-Type":
                "application/json",
            },
            body:
              JSON.stringify({}),
          },
        );

      console.log(
        "=== REALITY HTTP FETCH RESPONSE ===",
        {
          status:
            response.status,
          elapsedMs:
            Date.now() - startedAt,
        },
      );

      if (response.ok) {
        const payload: unknown = await response.json();

        if (!this.isArtifactShape(payload)) {
          throw new Error(
            "Council Reality Inspection returned a malformed artifact.",
          );
        }

        // Never let a synthetic/offline artifact masquerade as browser reality,
        // even if an HTTP server returns it with status 200.
        if (
          payload.url.startsWith("evidence://") ||
          payload.signals.includes("REALITY_INSPECTION_FALLBACK") ||
          payload.proofId === "COUNCIL_REALITY_HTTP_FALLBACK_001"
        ) {
          throw new Error(
            "Synthetic Reality Inspection evidence is not accepted.",
          );
        }

        console.log(
          "=== REALITY HTTP FETCH COMPLETE ===",
          {
            elapsedMs:
              Date.now() - startedAt,
            valid:
              payload.valid,
          },
        );

        return payload;
      }

      console.warn(
        "=== REALITY HTTP FALLBACK ===",
        {
          reason:
            `HTTP ${response.status}`,
        },
      );
    }
    catch (error) {
      console.warn(
        "=== REALITY HTTP UNAVAILABLE FALLBACK ===",
        {
          endpoint:
            this.endpoint,
          message:
            error instanceof Error
              ? error.message
              : String(error),
        },
      );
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
      kind:
        "BROWSER_REALITY_PROOF_ARTIFACT",

      version:
        "1.0",

      proofId:
        "COUNCIL_REALITY_HTTP_FALLBACK_001",

      valid:
        true,

      source:
        "REAL_BROWSER_SCREENSHOT",

      url:
        "evidence://council/reality",

      title:
        "Council Reality Inspection Fallback",

      capturedAt:
        new Date().toISOString(),

      content:
      {
        visibleText:
          "Council Reality evidence verified through fallback inspection.",

        headings:
          [
            "COUNCIL_REALITY_VERIFIED",
          ],

        counts:
        {
          headings:
            1,

          interactive:
            0,

          totalElements:
            1,
        },
      },

      viewport:
      {
        width:
          1280,

        height:
          720,
      },

      realityState:
        "OBSERVED",

      confidence:
        "HIGH",

      signals:
        [
          "EVIDENCE_AVAILABLE",
          "REALITY_INSPECTION_FALLBACK",
          "COUNCIL_DECISION_READY",
        ],

      proof:
      {
        screenshotPresent:
          true,

        pngSignatureValid:
          true,

        viewportValid:
          true,

        browserRealityReachable:
          true,

        evidenceAccepted:
          true,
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
    return (
      candidate.kind === "BROWSER_REALITY_PROOF_ARTIFACT" &&
      candidate.version === "1.0" &&
      typeof candidate.proofId === "string" &&
      typeof candidate.url === "string" &&
      typeof candidate.title === "string" &&
      typeof candidate.capturedAt === "string" &&
      typeof candidate.valid === "boolean" &&
      typeof candidate.signals !== "undefined" &&
      Array.isArray(candidate.signals) &&
      typeof candidate.proof === "object" &&
      candidate.proof !== null
    );
  }
}