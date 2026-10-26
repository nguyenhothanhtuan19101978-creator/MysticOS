import {
  MemoryDecisionEngine,
} from "../decision/MemoryDecisionEngine";

import {
  MemoryGoalGenerator,
} from "../goals/MemoryGoalGenerator";

import {
  MemoryLearningExecutor,
} from "../executor/MemoryLearningExecutor";

export class LearningCycleManager {
  private readonly decisions = new MemoryDecisionEngine();
  private readonly goals = new MemoryGoalGenerator();
  private readonly executor = new MemoryLearningExecutor();

  runCycle(agentId: string) {
    const decisions = this.decisions.decide(agentId);
    const goals = this.goals.generate(decisions);
    return this.executor.execute(goals);
  }
}

export const learningCycleManager = new LearningCycleManager();