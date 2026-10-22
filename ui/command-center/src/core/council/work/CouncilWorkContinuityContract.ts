import type {
  CouncilDailyWorkRequest,
} from "../../bicanh/consultation/daily/CouncilDailyWorkContract";

/** Request fields safe for persistence; credentials and security state are excluded. */
export type CouncilWorkContinuityRequest = Omit<
  CouncilDailyWorkRequest,
  "securityContext"
>;

export interface CouncilWorkContinuityRecord {
  readonly workId: string;
  readonly request: CouncilWorkContinuityRequest;
  readonly updatedAt: string;
}

export interface CouncilWorkContinuityStore {
  save(record: CouncilWorkContinuityRecord): Promise<void>;
  load(workId: string): Promise<CouncilWorkContinuityRecord | null>;
  loadActive(): Promise<CouncilWorkContinuityRecord | null>;
  clear(workId: string): Promise<void>;
}
