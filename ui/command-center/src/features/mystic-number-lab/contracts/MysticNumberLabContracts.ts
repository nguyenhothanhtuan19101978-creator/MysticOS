export const MYSTIC_NUMBER_LAB_SCHEMA_VERSION = 1 as const;

export type ResearchMode = "descriptive" | "inferential" | "bayesian" | "simulation" | "validation" | "full_daily";
export type AgentTaskStatus = "queued" | "running" | "completed" | "partial" | "failed" | "blocked";
export type EvidenceLevel = "exploratory" | "validated" | "insufficient";
export type ReportConclusion = "evidence_found" | "no_edge_detected" | "inconclusive" | "invalid_data";
export type ValidationSeverity = "error" | "warning";

export interface LotteryDefinition {
    readonly schemaVersion: typeof MYSTIC_NUMBER_LAB_SCHEMA_VERSION;
    readonly lotteryTypeId: string;
    readonly regionId: string;
    readonly version: string;
    readonly displayName: string;
    readonly numberCount: number;
    readonly minNumber: number;
    readonly maxNumber: number;
    readonly allowDuplicates: boolean;
    readonly orderMatters: boolean;
    readonly timeZone?: string;
}

export interface DrawSource {
    readonly sourceId: string;
    readonly sourceRecordId: string;
    readonly sourceHash: string;
}

export interface DrawRecord {
    readonly schemaVersion: typeof MYSTIC_NUMBER_LAB_SCHEMA_VERSION;
    readonly drawId: string;
    readonly lotteryTypeId: string;
    readonly regionId: string;
    readonly definitionVersion: string;
    readonly drawAt: string;
    readonly numbers: readonly number[];
    readonly source: DrawSource;
    readonly importedAt: string;
    readonly status: "pending" | "validated" | "rejected";
}

export interface ResearchDateRange {
    readonly from: string;
    readonly to: string;
}

export interface ResearchRequest {
    readonly schemaVersion: typeof MYSTIC_NUMBER_LAB_SCHEMA_VERSION;
    readonly requestId: string;
    readonly lotteryTypeId: string;
    readonly regionId: string;
    readonly definitionVersion: string;
    readonly analysisAsOf: string;
    readonly datasetVersion: string;
    readonly dateRange: ResearchDateRange;
    readonly researchMode: ResearchMode;
    readonly methodIds: readonly string[];
    readonly validationPolicyVersion: string;
    readonly randomSeed?: number;
}

export interface AgentTask {
    readonly runId: string;
    readonly taskId: string;
    readonly agentId: string;
    readonly skillIds: readonly string[];
    readonly inputArtifactIds: readonly string[];
    readonly objective: string;
    readonly constraints: readonly string[];
}

export interface Finding {
    readonly findingId: string;
    readonly statement: string;
    readonly metricId: string;
    readonly value: number;
    readonly baseline?: number;
    readonly sampleSize: number;
    readonly pValue?: number;
    readonly adjustedPValue?: number;
    readonly confidenceInterval?: { readonly lower: number; readonly upper: number };
    readonly evidenceLevel: EvidenceLevel;
    readonly limitations: readonly string[];
}

export interface AgentResult {
    readonly runId: string;
    readonly taskId: string;
    readonly status: Exclude<AgentTaskStatus, "queued" | "running">;
    readonly findings: readonly Finding[];
    readonly warnings: readonly string[];
    readonly artifactIds: readonly string[];
    readonly methodVersions: Readonly<Record<string, string>>;
    readonly datasetHash: string;
    readonly completedAt: string;
}

export interface DailyReportValidationResult {
    readonly passed: boolean;
    readonly policyVersion: string;
    readonly checks: readonly {
        readonly checkId: string;
        readonly passed: boolean;
        readonly details: string;
    }[];
}

export interface DailyResearchReport {
    readonly schemaVersion: typeof MYSTIC_NUMBER_LAB_SCHEMA_VERSION;
    readonly runId: string;
    readonly generatedAt: string;
    readonly analysisAsOf: string;
    readonly lotteryTypeId: string;
    readonly regionId: string;
    readonly definitionVersion: string;
    readonly datasetVersion: string;
    readonly datasetHash: string;
    readonly findings: readonly Finding[];
    readonly validation: DailyReportValidationResult;
    readonly conclusion: ReportConclusion;
    readonly limitations: readonly string[];
}
