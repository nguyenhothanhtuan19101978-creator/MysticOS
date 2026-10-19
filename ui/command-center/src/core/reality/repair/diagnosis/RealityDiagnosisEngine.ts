import type { RealityIssueContract } from "../contracts/RealityIssueContract";
import type { RealityLiveEvidence } from "../live-evidence/contracts/RealityLiveEvidence";

export class RealityDiagnosisEngine {
  analyze(evidence: RealityLiveEvidence): RealityIssueContract {
    if (evidence?.webglContextLost) {
      return {
        id: "WEBGL_CONTEXT_LOST",

        layer: "SPATIAL_RENDERER",

        message: "Three.js WebGL context lost",

        severity: "P0",

        timestamp: new Date().toISOString(),
      };
    }

    return {
      id: "NO_FAILURE",

      layer: "UNKNOWN",

      message: "Reality healthy",

      severity: "LOW",

      timestamp: new Date().toISOString(),
    };
  }
}
