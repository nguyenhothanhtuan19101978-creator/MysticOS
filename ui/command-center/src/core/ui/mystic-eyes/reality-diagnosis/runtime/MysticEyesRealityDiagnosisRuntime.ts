import { MysticEyesRealityDiagnosisEngine } from "../engine/MysticEyesRealityDiagnosisEngine";
import { MysticRealityReportGenerator } from "../report/MysticRealityReportGenerator";

interface MysticEyesRealityEvidence {
  visual: boolean;
  spatial: boolean;
  consoleErrors: number;
  interaction: boolean;
}

export class MysticEyesRealityDiagnosisRuntime {
  engine = new MysticEyesRealityDiagnosisEngine();
  report = new MysticRealityReportGenerator();

  execute(evidence: MysticEyesRealityEvidence) {
    const result = this.engine.diagnose(evidence);
    return this.report.generate(result);
  }
}