export type ArchitectureRole =
  | "SYSTEM_ARCHITECT"
  | "AUTOMATION_ARCHITECT";


export interface ArchitectureDecisionRecord {

  id: string;

  role: ArchitectureRole;

  title: string;

  decision: string;

  reason: string;

  affectedModules: string[];

  automationOpportunity?: string;

  createdAt: string;

}