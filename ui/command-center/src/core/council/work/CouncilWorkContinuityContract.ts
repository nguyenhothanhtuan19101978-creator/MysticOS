import type { CouncilDailyWorkRequest } from "../../bicanh/consultation/daily/CouncilDailyWorkContract";

export interface CouncilWorkContinuityRecord {
  readonly workId: string;
  readonly request: CouncilDailyWorkRequest;
  readonly updatedAt: string;
}

export interface CouncilWorkContinuityStore {
  save(record: CouncilWorkContinuityRecord): Promise<void>;
  load(workId: string): Promise<CouncilWorkContinuityRecord | null>;
  loadActive(): Promise<CouncilWorkContinuityRecord | null>;
  clear(workId: string): Promise<void>;
}
