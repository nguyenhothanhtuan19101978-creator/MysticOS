export interface ResearchPreflightEvidence {
    readonly consensusDatasetAvailable: boolean;
    readonly consensusProvenanceVerified: boolean;
    readonly reviewedHmmRegistryAvailable: boolean;
    readonly approvedP4PreregistrationAvailable: boolean;
    readonly sourceBoundP4RegistryAvailable: boolean;
    readonly completeFiveRoleAdapterManifestAvailable: boolean;
    readonly productionExecutionCompositionAvailable: boolean;
}

export interface ResearchPreflightCheck {
    readonly id: keyof ResearchPreflightEvidence;
    readonly label: string;
    readonly ready: boolean;
    readonly blocker: string;
}

export interface ResearchPreflightReport {
    readonly checks: readonly ResearchPreflightCheck[];
    readonly ready: boolean;
    readonly blockers: readonly string[];
}

const CHECKS: readonly Omit<ResearchPreflightCheck, "ready">[] = [
    {
        id: "consensusDatasetAvailable",
        label: "Consensus dataset",
        blocker: "Chưa có consensus dataset production được phê duyệt."
    },
    {
        id: "consensusProvenanceVerified",
        label: "Dataset provenance và catalogue evidence",
        blocker: "Chưa xác minh đầy đủ hash, issuer/station catalogue và source evidence."
    },
    {
        id: "reviewedHmmRegistryAvailable",
        label: "Reviewed HMM parameter registry",
        blocker: "Chưa có HMM parameter registry được rà soát và phê duyệt."
    },
    {
        id: "approvedP4PreregistrationAvailable",
        label: "Approved P4 preregistration",
        blocker: "Chưa có statistical protocol P4 được preregister và phê duyệt."
    },
    {
        id: "sourceBoundP4RegistryAvailable",
        label: "Source-bound P4 executors",
        blocker: "Chưa provision đủ ba P4 executor source-bound đã được chấp thuận."
    },
    {
        id: "completeFiveRoleAdapterManifestAvailable",
        label: "Five-role adapter manifest",
        blocker: "Chưa có manifest đủ năm adapter role với implementation identity và deterministic provenance."
    },
    {
        id: "productionExecutionCompositionAvailable",
        label: "Application-owned production execution composition",
        blocker: "Chưa có production composition root được bind vào ứng dụng."
    }
] as const;

/** Evaluate production readiness from explicit evidence; missing evidence always blocks. */
export function evaluateResearchPreflight(
    evidence: ResearchPreflightEvidence
): ResearchPreflightReport {
    const checks = CHECKS.map(check => Object.freeze({
        ...check,
        ready: evidence[check.id] === true
    }));
    const blockers = checks.filter(check => !check.ready).map(check => check.blocker);
    return Object.freeze({
        checks: Object.freeze(checks),
        ready: blockers.length === 0,
        blockers: Object.freeze(blockers)
    });
}

/** UI default: no production dossier has been supplied or verified by an owner. */
export const UNCONFIGURED_RESEARCH_PREFLIGHT: ResearchPreflightEvidence = Object.freeze({
    consensusDatasetAvailable: false,
    consensusProvenanceVerified: false,
    reviewedHmmRegistryAvailable: false,
    approvedP4PreregistrationAvailable: false,
    sourceBoundP4RegistryAvailable: false,
    completeFiveRoleAdapterManifestAvailable: false,
    productionExecutionCompositionAvailable: false
});
