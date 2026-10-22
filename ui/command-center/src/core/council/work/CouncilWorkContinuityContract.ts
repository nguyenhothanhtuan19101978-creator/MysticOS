import type {
  CouncilDailyWorkRequest,
} from "../../bicanh/consultation/daily/CouncilDailyWorkContract";

import type {
  RealityInspectionReport,
} from "../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport";

/** Request fields safe for persistence; credentials and security state are excluded. */
export type CouncilWorkContinuityRequest = Omit<
  CouncilDailyWorkRequest,
  "securityContext" | "realityInspection"
> & {
  readonly realityInspection?: RealityInspectionReport | null;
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
