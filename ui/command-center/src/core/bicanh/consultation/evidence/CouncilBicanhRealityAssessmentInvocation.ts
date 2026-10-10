import { CouncilBicanhEvidenceBundleInvocation } from "./CouncilBicanhEvidenceBundleInvocation";

import { CouncilBicanhEvidenceFindingConsumer } from "./CouncilBicanhEvidenceFindingConsumer";

import type { CouncilBicanhEvidenceBundle } from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";

import type { CouncilBicanhRealityDiagnostics } from "./CouncilBicanhRealityAssessmentContract";

import type { SecurityContext } from "../../../security/context/SecurityContextTypes";

import type { RealityInspectionReport } from "../../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport";

import type {
  CouncilBicanhRealityProofVerificationProvider,
} from "../../evidence/verification/CouncilBicanhRealityProofVerificationProvider";

export interface CouncilBicanhRealityAssessment {
  readonly kind: "COUNCIL_BICANH_REALITY_ASSESSMENT";

  readonly checkpoint: string;

  readonly assessment: "OBSERVED" | "PARTIAL" | "UNAVAILABLE";

  readonly severity: "INFO" | "WARNING" | "CRITICAL";

  readonly evidence: {
    readonly content: boolean;
    readonly runtime: boolean;
    readonly manifest: boolean;
    readonly file: boolean;
  };

  readonly diagnostics: CouncilBicanhRealityDiagnostics;

  readonly finding: string;

  readonly recommendation: string;

  readonly fileEvidenceContent: string | null;

  readonly capturedAt: string;
}

export interface CouncilBicanhRealityAssessmentRequest {
  readonly requester: string;

  readonly checkpoint: string;

  readonly resource?: string;

  readonly securityContext: SecurityContext;

  readonly evidenceBundle?: CouncilBicanhEvidenceBundle;

  readonly realityInspection?: RealityInspectionReport | null;
}

export class CouncilBicanhRealityAssessmentInvocation {
  private readonly bundle: CouncilBicanhEvidenceBundleInvocation;

  private readonly findingConsumer =
    new CouncilBicanhEvidenceFindingConsumer();

  constructor(
    realityProofVerificationProvider?: CouncilBicanhRealityProofVerificationProvider,
  ) {
    this.bundle = new CouncilBicanhEvidenceBundleInvocation(
      realityProofVerificationProvider,
    );
  }

  async invoke(
    request: CouncilBicanhRealityAssessmentRequest,
  ): Promise<CouncilBicanhRealityAssessment> {
    /*
     * Reuse a previously acquired evidence bundle when supplied.
     *
     * A supplied bundle is external input at this trust boundary.
     * Its self-reported Reality Proof flags must not, by themselves,
     * authorize an OBSERVED assessment.
     *
     * When acquisition is required, the request-scoped SecurityContext
     * must cross the evidence boundary unchanged.
     */
    const bundleWasProvided =
      request.evidenceBundle !== undefined;

    const bundle =
      request.evidenceBundle ??
      (await this.bundle.invoke({
        requester: request.requester,
        checkpoint: request.checkpoint,
        resource: request.resource,
        securityContext: request.securityContext,
      }));
       const finding =
      this.findingConsumer.assess(bundle);
    const inspectionPassed =
      request.realityInspection?.status === "PASS" &&
      request.realityInspection.observations.length > 0 &&
      request.realityInspection.observations.every(
        (observation) =>
          observation.visible === true &&
          observation.mounted === true &&
          observation.responsive === true &&
          Array.isArray(observation.issues) &&
          observation.issues.length === 0,
      );
     const proof =
      bundle.realityProofVerification;

    /*
     * Fail closed:
     *
     * 1. A supplied bundle cannot authenticate itself.
     * 2. Proof must be present and explicitly accepted.
     * 3. Integrity and proof validation must both pass.
     * 4. Actual and expected fingerprints must be non-empty and match.
     *
     * This prevents a forged, prebuilt bundle from reaching OBSERVED
     * merely by setting its verification flags to true.
     */
    const realityProofVerified =
      !bundleWasProvided &&
      proof !== null &&
      proof !== undefined &&
      proof.verified === true &&
      proof.targetUrlValid === true &&
      proof.integrityValid === true &&
      proof.proofValid === true &&
      typeof proof.fingerprint === "string" &&
      proof.fingerprint.trim().length > 0 &&
      typeof proof.expectedFingerprint === "string" &&
      proof.expectedFingerprint.trim().length > 0 &&
      proof.fingerprint === proof.expectedFingerprint;

    const assessment =
  finding.assessment === "UNAVAILABLE"
    ? "UNAVAILABLE"
    : !realityProofVerified || !inspectionPassed
      ? "PARTIAL"
      : "OBSERVED";

    const severity =
      assessment === "OBSERVED"
        ? "INFO"
        : assessment === "UNAVAILABLE"
          ? "CRITICAL"
          : "WARNING";

    const rendering =
      bundle.runtime.rendering.hasRenderableSurface;

    const online =
      bundle.runtime.runtime.online;

    const errors =
      bundle.runtime.health.errors;

        return {
      kind: "COUNCIL_BICANH_REALITY_ASSESSMENT",

      checkpoint: request.checkpoint,

      assessment,

      severity,

      evidence: {
        content: bundle.content.available === true,

        runtime: bundle.runtime.available === true,

        manifest: bundle.manifest.complete === true,

        file: bundle.fileEvidence.available === true,
      },

      diagnostics: {
        runtimeRendering: rendering,

        runtimeOnline: online,

        runtimeHealthErrors: errors,

        runtimeHealthWarnings: bundle.runtime.health.warnings,
      },

      finding: finding.finding,

      recommendation: finding.recommendation,

      fileEvidenceContent: finding.fileEvidenceContent,

      capturedAt: finding.capturedAt,
    };
  }
}
