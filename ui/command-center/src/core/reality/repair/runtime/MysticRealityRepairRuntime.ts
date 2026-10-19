import { RealityDiagnosisEngine } from "../diagnosis/RealityDiagnosisEngine";

import { RealityRepairDecisionEngine } from "../decision/RealityRepairDecisionEngine";

import { RealityAutomationAdapter } from "../automation/RealityAutomationAdapter";

import { RealityRepairVerification } from "../verification/RealityRepairVerification";

import type { RealityLiveEvidence } from "../live-evidence/contracts/RealityLiveEvidence";

export class MysticRealityRepairRuntime {
  diagnosis = new RealityDiagnosisEngine();

  decision = new RealityRepairDecisionEngine();

  automation = new RealityAutomationAdapter();

  verification = new RealityRepairVerification();

  execute(evidence: RealityLiveEvidence) {
    const issue = this.diagnosis.analyze(evidence);

    const decision = this.decision.decide(issue);

    const result = this.automation.execute(decision);

    return this.verification.verify(result);
  }
}
