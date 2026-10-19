export interface RealityAutomationResult {
  executed: boolean;
  action: string;
  automation: string;
}

export interface RealityRepairVerificationResult {
  status: "REPAIR_PIPELINE_READY" | "FAILED";
  timestamp: string;
}
