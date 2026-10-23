import type {
  RealityEvidenceAssembly,
  RealityEvidenceAssembler,
} from "./RealityEvidenceAssemblyContract.js";
export class BrowserRealityEvidenceAssembler
  implements RealityEvidenceAssembler
{
  assemble(input: {
    readonly interpretation: RealityEvidenceAssembly["interpretation"];
    readonly observation: RealityEvidenceAssembly["observation"];
  }): RealityEvidenceAssembly {
    const valid =
      input.interpretation.valid &&
      input.observation.realityState === "OBSERVED" &&
      input.observation.confidence === "HIGH";

    return {
      kind: "REALITY_EVIDENCE_ASSEMBLY",
      valid,
      interpretation: input.interpretation,
      observation: input.observation,
    };
  }
}