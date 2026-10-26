import type { TempleExecutionTask } from "./TempleExecutionTask";
import type { TempleExecutionState } from "./TempleExecutionState";
import { TempleAutonomousExecutor } from "./TempleAutonomousExecutor";
import { TempleExecutionMonitor } from "./TempleExecutionMonitor";

export class TempleAutonomousExecutionController {
  private executor: TempleAutonomousExecutor;
  private monitor: TempleExecutionMonitor;

  constructor() {
    this.executor = new TempleAutonomousExecutor();
    this.monitor = new TempleExecutionMonitor();
  }

  run(task: TempleExecutionTask, state: TempleExecutionState) {
    return {
      result: this.executor.execute(task),
      monitor: this.monitor.observe(state)
    };
  }
}
