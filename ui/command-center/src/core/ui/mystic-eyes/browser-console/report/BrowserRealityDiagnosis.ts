interface BrowserRealityEvidence {
  errors: unknown[];
  warnings: unknown[];
}

export class BrowserRealityDiagnosis {
  analyze(evidence: BrowserRealityEvidence) {
    return {
      consoleErrors: evidence.errors.length,
      consoleWarnings: evidence.warnings.length,
      runtimeHealthy: evidence.errors.length === 0,
    };
  }
}