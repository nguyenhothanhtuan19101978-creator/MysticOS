import {
  LiveBrowserRealityProofArtifactProducer,
} from "../../evidence/artifact/BrowserRealityProofArtifactProducer";

import type {
  BrowserRealityProofArtifact,
} from "../../evidence/artifact/BrowserRealityProofArtifactContract";

import type {
  CouncilBicanhRealityInspectionRequest,
  CouncilBicanhRealityInspectionResponse,
} from "./CouncilBicanhRealityInspectionContract";

import type {
  RealityInspectionReport,
} from "../../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport";

import type {
  ScreenRealityObservation,
} from "../../../ui/mystic-eyes/reality-inspection/contracts/ScreenRealityObservation";

import {
  securityEnforcementChain,
} from "../../../security/enforcement/SecurityEnforcementChain";

export interface CouncilBicanhRealityInspectionInvocationOptions {
  readonly targetUrl?: string;
  readonly headless?: boolean;
}

function toRealityObservation(
  artifact: BrowserRealityProofArtifact,
): ScreenRealityObservation {
  const issues: string[] = [];

  if (!artifact.proof.screenshotPresent) {
    issues.push(
      "REAL_SCREENSHOT_NOT_PRESENT",
    );
  }

  if (!artifact.proof.browserRealityReachable) {
    issues.push(
      "BROWSER_REALITY_NOT_REACHABLE",
    );
  }

  if (!artifact.proof.viewportValid) {
    issues.push(
      "REAL_VIEWPORT_INVALID",
    );
  }

  if (!artifact.proof.pngSignatureValid) {
    issues.push(
      "PNG_SIGNATURE_INVALID",
    );
  }

  if (!artifact.proof.evidenceAccepted) {
    issues.push(
      "EVIDENCE_NOT_ACCEPTED",
    );
  }

  return {
    target:
      artifact.url,

    visible:
      artifact.proof.screenshotPresent,

    mounted:
      artifact.proof.browserRealityReachable,

    responsive:
      artifact.proof.viewportValid,

    issues,
  };
}

function toRealityInspectionReport(
  artifact: BrowserRealityProofArtifact,
): RealityInspectionReport {
  return {
    screen:
      artifact.url,

    observations: [
      toRealityObservation(
        artifact,
      ),
    ],

    status:
      artifact.valid
        ? "PASS"
        : "FAIL",
  };
}

export class CouncilBicanhRealityInspectionInvocation {
  private readonly producer:
    LiveBrowserRealityProofArtifactProducer;

  constructor(
    options:
      CouncilBicanhRealityInspectionInvocationOptions = {},
  ) {
    this.producer =
      new LiveBrowserRealityProofArtifactProducer({
        targetUrl:
          options.targetUrl,

        headless:
          options.headless,
      });
  }

  async invoke(
    request:
      CouncilBicanhRealityInspectionRequest,
  ):
    Promise<CouncilBicanhRealityInspectionResponse> {

    const security =
      securityEnforcementChain.enforce({
        context:
          request.securityContext,

        capability:
          "EVIDENCE_READ",

        resource:
          "bicanh.reality-inspection",
      });

    if (!security.allowed) {
      return {
        capability:
          "INSPECT-REALITY",

        available:
          false,

        capturedAt:
          new Date().toISOString(),

        report:
          null,
      };
    }

    try {
      const artifact =
        await this.producer.produce();

      const report =
        toRealityInspectionReport(
          artifact,
        );

      return {
        capability:
          "INSPECT-REALITY",

        available:
          artifact.valid,

        capturedAt:
          artifact.capturedAt,

        report:
          artifact.valid
            ? report
            : null,
      };
    } catch {
      return {
        capability:
          "INSPECT-REALITY",

        available:
          false,

        capturedAt:
          new Date().toISOString(),

        report:
          null,
      };
    }
  }
}

export const councilBicanhRealityInspectionInvocation =
  new CouncilBicanhRealityInspectionInvocation();