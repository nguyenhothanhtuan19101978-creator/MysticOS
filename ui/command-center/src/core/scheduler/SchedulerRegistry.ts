import type { SchedulerJob } from "./SchedulerJob";

class SchedulerRegistry {
  private jobs: SchedulerJob[] = [];

  register(job: SchedulerJob) {
    this.jobs.push(job);
  }

  list() {
    return this.jobs;
  }
}

export const schedulerRegistry = new SchedulerRegistry();