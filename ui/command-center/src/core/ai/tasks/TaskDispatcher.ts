import { taskQueue } from "./TaskQueue";

import { agentMatcher } from "../matching/AgentMatcher";

import { memoryRecall } from "../memory/MemoryRecall";

class TaskDispatcher {
  dispatch() {
    const task = taskQueue.getNext();

    if (!task) {
      console.log("No pending tasks");

      return;
    }

    const agent = agentMatcher.findBestAgent(task);

    if (!agent) {
      console.warn("No suitable agent found.");
      return;
    }

    const memories = memoryRecall.recall(agent.id, task.description);

    console.log("🧠 Recalled Memories:", memories);

    if (!agent) {
      console.log("No agent available");

      return;
    }

    task.assignedAgent = agent.id;

    task.status = "assigned";

    console.log(
      "🚀 Auto Assigned:",

      task.title,

      "→",

      agent.name,
    );
  }
}

export const taskDispatcher = new TaskDispatcher();
