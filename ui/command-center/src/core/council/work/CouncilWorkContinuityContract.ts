import type {
  CouncilDailyWorkRequest,
} from "../../bicanh/consultation/daily/CouncilDailyWorkContract";

/** Request fields safe for persistence; credentials and observed page content are excluded. */
export type CouncilWorkContinuityRequest = Omit<
  CouncilDailyWorkRequest,
  "securityContext" | "realityInspection"
> & {
  readonly realityInspection?: null;
};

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
