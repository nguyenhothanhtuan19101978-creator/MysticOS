import type { Workflow } from "./Workflow";

class WorkflowRegistry {
  private workflows = new Map<string, Workflow>();

  register(workflow: Workflow) {
    this.workflows.set(workflow.id, workflow);
  }

  get(id: string) {
    return this.workflows.get(id);
  }

  list() {
    return [...this.workflows.values()];
  }
}

export const workflowRegistry = new WorkflowRegistry();