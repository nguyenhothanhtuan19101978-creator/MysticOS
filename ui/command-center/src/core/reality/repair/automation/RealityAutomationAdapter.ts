import type { RealityRepairDecision } from "../contracts/RealityRepairDecision";

import type { RealityAutomationResult } from "../contracts/RealityRepairResult";
export class RealityAutomationAdapter {
  execute(decision: RealityRepairDecision): RealityAutomationResult {
    console.log(
      "MysticOS Automation Decision",

      decision,
    );

    return {
      executed: true,

      action: decision.action,

      automation: decision.automation,
    };
  }
}
