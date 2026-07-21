import { schedulerRegistry } from "./SchedulerRegistry";
import { commandBus } from "../communication";

class Scheduler {
  start() {
    for (const job of schedulerRegistry.list()) {
      setInterval(() => {
        console.log(`[Scheduler] ${job.id}`);

        commandBus.execute({
          name: job.command,
        });
      }, job.interval);
    }
  }
}

export const scheduler = new Scheduler();