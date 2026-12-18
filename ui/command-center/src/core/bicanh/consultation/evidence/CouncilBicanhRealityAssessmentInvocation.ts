import { CouncilBicanhEvidenceBundleInvocation } from "./CouncilBicanhEvidenceBundleInvocation";

import { CouncilBicanhEvidenceFindingConsumer } from "./CouncilBicanhEvidenceFindingConsumer";

import type { CouncilBicanhEvidenceBundle } from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";

import type { CouncilBicanhRealityDiagnostics } from "./CouncilBicanhRealityAssessmentContract";

import type { SecurityContext } from "../../../security/context/SecurityContextTypes";

import type { RealityInspectionReport } from "../../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport";

import type { CouncilBicanhRealityProofVerificationProvider } from "../../evidence/verification/CouncilBicanhRealityProofVerificationProvider";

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

  private readonly findingConsumer = new CouncilBicanhEvidenceFindingConsumer();

  private readonly realityProofVerificationProvider?: CouncilBicanhRealityProofVerificationProvider;

  constructor(
    realityProofVerificationProvider?: CouncilBicanhRealityProofVerificationProvider,
  ) {
    this.realityProofVerificationProvider = realityProofVerificationProvider;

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
    const bundleWasProvided = request.evidenceBundle !== undefined;

    const bundle =
      request.evidenceBundle ??
      (await this.bundle.invoke({
        requester: request.requester,
        checkpoint: request.checkpoint,
        resource: request.resource,
        securityContext: request.securityContext,
      }));

    const finding = this.findingConsumer.assess(bundle);

    /*
     * The requested evidence resource must match the resource bound to
     * the bundle. This check is separate from Reality Proof target binding.
     */
    const verificationResource = request.resource ?? bundle.resource;

    const resourceMatchesBundle = verificationResource === bundle.resource;

    /*
     * A supplied bundle must be re-verified by the configured provider.
     * The provider selects its target from trusted server-side configuration;
     * bundle.resource is not forwarded as a Reality Proof target.
     *
     * If no provider exists, verification returns null and fails closed.
     */
    let proofVerificationFailed = false;
    let proof = bundle.realityProofVerification;

    if (bundleWasProvided) {
      proof = null;

      if (resourceMatchesBundle) {
        try {
          proof = (await this.realityProofVerificationProvider?.verify()) ?? null;
        } catch {
          // A verifier outage must not abort Council assessment or authorize OBSERVED.
          proofVerificationFailed = true;
        }
      }
    }

    /*
     * Reality Inspection is necessary but not sufficient.
     *
     * Every observation must be visible, mounted, responsive, and free
     * of reported issues.
     */
    const inspection = request.realityInspection;

    const inspectionPassed =
      inspection?.status === "PASS" &&
      inspection.observations.length > 0 &&
      inspection.observations.every(
        (observation) =>
          observation.visible === true &&
          observation.mounted === true &&
          observation.responsive === true &&
          Array.isArray(observation.issues) &&
          observation.issues.length === 0,
      );

    /*
     * Fail closed:
     *
     * 1. The requested resource must match the bundle resource.
     * 2. A supplied bundle must be independently re-verified.
     * 3. Proof must be present and explicitly accepted.
     * 4. Target URL, integrity, and proof validation must pass.
     * 5. Actual and expected fingerprints must be non-empty and match.
     *
     * Inspection PASS alone can never authorize OBSERVED.
     */
    const realityProofVerified =
      resourceMatchesBundle &&
      proof !== null &&
      proof !== undefined &&
      proof.verified === true &&
      proof.targetUrlValid === true &&
      proof.integrityValid === true &&
      proof.proofValid === true &&
      Array.isArray(proof.reasons) &&
      proof.reasons.includes("REALITY_PROOF_ATTESTATION_SIGNATURE_VALID") &&
      typeof proof.fingerprint === "string" &&
      proof.fingerprint.trim().length > 0 &&
      typeof proof.expectedFingerprint === "string" &&
      proof.expectedFingerprint.trim().length > 0 &&
      proof.fingerprint === proof.expectedFingerprint;

    const assessment =
      finding.assessment === "UNAVAILABLE"
        ? "UNAVAILABLE"
        : finding.assessment !== "OBSERVED" ||
            !realityProofVerified ||
            !inspectionPassed
          ? "PARTIAL"
          : "OBSERVED";

    console.log(
      "=== REALITY ASSESSMENT GATE DIAGNOSTIC ===",
      JSON.stringify(
        {
          bundleWasProvided,
          resourceMatchesBundle,
          findingAssessment: finding.assessment,
          proofPresent: proof !== null && proof !== undefined,
          proofVerificationFailed,
          proofVerified: proof?.verified === true,
          proofTargetUrlValid: proof?.targetUrlValid === true,
          proofIntegrityValid: proof?.integrityValid === true,
          proofValid: proof?.proofValid === true,
          signatureMarkerPresent:
            proof?.reasons?.includes(
              "REALITY_PROOF_ATTESTATION_SIGNATURE_VALID",
            ) === true,
          fingerprintMatches:
            typeof proof?.fingerprint === "string" &&
            proof.fingerprint.trim().length > 0 &&
            typeof proof.expectedFingerprint === "string" &&
            proof.expectedFingerprint.trim().length > 0 &&
            proof.fingerprint === proof.expectedFingerprint,
          inspectionPassed,
          evidence: {
            content: bundle.content.available === true,
            runtime: bundle.runtime.available === true,
            manifest: bundle.manifest.complete === true,
            file: bundle.fileEvidence.available === true,
          },
          runtimeRendering:
            bundle.runtime.rendering.hasRenderableSurface,
          runtimeOnline: bundle.runtime.runtime.online,
          runtimeHealthErrors: bundle.runtime.health.errors,
          runtimeHealthWarnings: bundle.runtime.health.warnings,
          finalAssessment: assessment,
        },
        null,
        2,
      ),
    );

    const severity =
      assessment === "OBSERVED"
        ? "INFO"
        : assessment === "UNAVAILABLE"
          ? "CRITICAL"
          : "WARNING";

    const rendering = bundle.runtime.rendering.hasRenderableSurface;

    const online = bundle.runtime.runtime.online;

    const errors = bundle.runtime.health.errors;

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
