import { workflowRegistry } from "./WorkflowRegistry";

class WorkflowEngine {
  async execute(id: string) {
    const workflow = workflowRegistry.get(id);

    if (!workflow) {
      console.warn(`Workflow ${id} not found`);
      return;
    }

    console.log(`▶ Workflow: ${workflow.name}`);

    for (const step of workflow.steps) {
      console.log(`   → ${step.id}`);
      await step.execute();
    }

    console.log(`✔ Workflow Finished`);
  }
}

export const workflowEngine = new WorkflowEngine();