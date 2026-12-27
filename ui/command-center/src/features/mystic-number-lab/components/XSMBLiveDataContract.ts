export type XSMBLiveSourceMode = "LIVE" | "LOCAL" | "DEMO";
export type XSMBTierId = "db" | "g1" | "g2" | "g3" | "g4" | "g5" | "g6" | "g7";

export interface XSMBLiveSnapshot {
  readonly schemaVersion: 1;
  readonly source: "LIVE";
  readonly sourceUrl: string;
  readonly resultCount: 27;
  readonly drawDate: string;
  readonly fetchedAt: string;
  readonly contentHash: string;
  readonly provider: "XoSoVN";
  readonly results: Readonly<Record<XSMBTierId, readonly string[]>>;
}

export interface XSMBCollectorStatus {
  readonly status: "running" | "retrying" | "success" | "failed";
  readonly attempt: number | null;
  readonly maxAttempts: 5 | null;
  readonly lastAttemptAt: string;
  readonly error: string | null;
}

export interface XSMBLiveResponse {
  readonly sourceMode: XSMBLiveSourceMode;
  readonly snapshot: XSMBLiveSnapshot | null;
  readonly collectorStatus?: XSMBCollectorStatus | null;
}
