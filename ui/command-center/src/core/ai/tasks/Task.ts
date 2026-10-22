import type { TaskStatus } from "./TaskStatus";

export interface Task {
  id: string;

  title: string;

  description: string;

  assignedAgent?: string;

  priority: number;

  status: TaskStatus;

  createdAt: number;
}
