export interface WorkflowStep {
  id: string;
  execute: () => Promise<void> | void;
}

export interface Workflow {
  id: string;
  name: string;
  steps: WorkflowStep[];
}