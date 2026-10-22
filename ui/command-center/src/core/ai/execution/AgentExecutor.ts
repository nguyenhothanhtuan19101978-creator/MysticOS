import type { Task } from "../tasks/Task";

import type { ExecutionResult } from "./ExecutionResult";

class AgentExecutor {
  execute(
    task: Task,

    agentId: string,
  ): ExecutionResult {
    console.log(
      "⚡ Agent Executing:",

      agentId,

      "Task:",

      task.title,
    );

    task.status = "working";

    const result: ExecutionResult = {
      taskId: task.id,

      agentId,

      success: true,

      output: `Task ${task.title} completed by ${agentId}`,

      timestamp: Date.now(),
    };

    task.status = "completed";

    return result;
  }
}

export const agentExecutor = new AgentExecutor();
