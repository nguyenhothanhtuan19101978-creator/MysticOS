export type FounderExperienceRuntimeStatus =
  | "INITIALIZING"
  | "ACTIVE"
  | "REFLECTING"
  | "COMPLETED";


export interface FounderExperienceRuntimeState {

  runtimeId: string;

  status: FounderExperienceRuntimeStatus;

  activeDomain?: string;

  lastSignal?: string;

  updatedAt: number;

}

