import type {
  ScreenshotRealityInterpretation,
} from "../interpretation/ScreenshotRealityInterpretationContract.js";

import type {
  MysticEyesRealityObservation,
} from "../observation/MysticEyesRealityObservationContract.js";

export interface RealityEvidenceAssembly {
  readonly kind: "REALITY_EVIDENCE_ASSEMBLY";
  readonly valid: boolean;
  readonly interpretation: ScreenshotRealityInterpretation;
  readonly observation: MysticEyesRealityObservation;
}

export interface RealityEvidenceAssembler {
  assemble(input: {
    readonly interpretation: ScreenshotRealityInterpretation;
    readonly observation: MysticEyesRealityObservation;
  }): RealityEvidenceAssembly;
}