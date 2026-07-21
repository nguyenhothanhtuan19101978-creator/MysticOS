export interface SchedulerJob {
  id: string;
  interval: number; // milliseconds
  command: string;
}