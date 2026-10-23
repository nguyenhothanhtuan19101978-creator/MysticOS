export type RuntimeHealingMemoryRole =
  | "FOUNDER"
  | "COUNCIL"
  | "AGENT"
  | "RUNTIME";

export interface RuntimeHealingMemoryRecord {
  id: string;
  agentId: string;
  category: "experience" | "knowledge" | "insight";
  source: "execution" | "agent" | "system" | "external" | "founder_awareness";
  content: unknown;
  importance: number;
  confidence: number;
  createdAt: number;
  updatedAt: number;
}

export interface RuntimeHealingGovernanceDecision {
  allowed: boolean;
  decision: "ALLOW" | "DENY" | "REVIEW";
  reason: string;
}

export interface RuntimeHealingGovernanceRequest {
  actor: string;
  role: RuntimeHealingMemoryRole;
  action: "WRITE";
  memory: RuntimeHealingMemoryRecord;
  purpose: string;
  confidence: number;
}

export interface RuntimeHealingAuditEntry {
  actor: string;
  action: string;
  allowed: boolean;
  timestamp: number;
  detail?: unknown;
}

export interface RuntimeHealingGovernancePort {
  evaluate(
    request: RuntimeHealingGovernanceRequest
  ): RuntimeHealingGovernanceDecision;
}

export interface RuntimeHealingAuditPort {
  record(entry: RuntimeHealingAuditEntry): void;
}

export interface RuntimeHealingMemoryPort {
  add(memory: RuntimeHealingMemoryRecord): RuntimeHealingMemoryRecord;
  analyze(): unknown;
}

export interface RuntimeHealingMemoryDependencies {
  governance: RuntimeHealingGovernancePort;
  audit: RuntimeHealingAuditPort;
  memory: RuntimeHealingMemoryPort;
}

export interface RuntimeHealingAuditReaderPort {
  list(): RuntimeHealingAuditEntry[];
}
