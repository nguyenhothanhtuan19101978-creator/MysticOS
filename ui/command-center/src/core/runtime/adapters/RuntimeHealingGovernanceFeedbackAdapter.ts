import { memoryAuditLog } from "../../ai/memory/governance/MemoryAuditLog";
import type {
  RuntimeHealingAuditEntry,
  RuntimeHealingAuditReaderPort
} from "../contracts/RuntimeHealingMemoryGovernancePort";
import { RuntimeHealingGovernanceFeedback } from "../RuntimeHealingGovernanceFeedbackService";

const auditReader: RuntimeHealingAuditReaderPort = {
  list(): RuntimeHealingAuditEntry[] {
    return memoryAuditLog.list();
  }
};

export const runtimeHealingGovernanceFeedback =
  new RuntimeHealingGovernanceFeedback(auditReader);
