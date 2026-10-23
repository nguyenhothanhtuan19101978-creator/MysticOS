import type {
  FounderArchitectureGovernanceRule,
} from "./FounderArchitectureGovernanceContract";

export const FounderArchitectureGovernanceRules:
    readonly FounderArchitectureGovernanceRule[] =
[
    {
        id:
            "FOUNDER-INTENT-FIRST",

        principle:
            "Founder intent has architectural priority.",

        intent:
            "Prevent implementation decisions from overriding original Founder direction.",

        scope:
            [
                "core",
                "runtime",
                "ui",
                "evidence"
            ],

        severity:
            "blocking",

        status:
            "active",

        forbiddenPatterns:
            [
                "silent assumption",
                "unverified architectural change"
            ],

        requiredEvidence:
            [
                "decision-record",
                "architecture-context"
            ],

        validationBoundary:
            "FounderGovernanceRuntime"
    },


    {
        id:
            "EVIDENCE-BEFORE-ACTION",

        principle:
            "Important actions require evidence trace.",

        intent:
            "Prevent undocumented architectural mutation.",

        scope:
            [
                "runtime",
                "migration",
                "governance"
            ],

        severity:
            "required",

        status:
            "active",

        forbiddenPatterns:
            [
                "action without evidence"
            ],

        requiredEvidence:
            [
                "evidence-record"
            ],

        validationBoundary:
            "EvidenceGovernanceBoundary"
    },


    {
        id:
            "BOUNDARY-PRESERVATION",

        principle:
            "Architectural boundaries must remain isolated.",

        intent:
            "Prevent cross-layer contamination.",

        scope:
            [
                "core",
                "ui",
                "memory",
                "evidence"
            ],

        severity:
            "blocking",

        status:
            "active",

        forbiddenPatterns:
            [
                "ui importing core authority",
                "memory acting as governance"
            ],

        requiredEvidence:
            [
                "boundary-validation"
            ],

        validationBoundary:
            "ArchitectureBoundaryValidator"
    },


    {
        id:
            "CAPABILITY-NOT-WORKAROUND",

        principle:
            "Build real capability instead of hiding missing capability.",

        intent:
            "Prevent temporary solutions becoming architecture.",

        scope:
            [
                "runtime",
                "feature"
            ],

        severity:
            "required",

        status:
            "active",

        forbiddenPatterns:
            [
                "fake capability",
                "temporary bypass"
            ],

        requiredEvidence:
            [
                "capability-analysis"
            ],

        validationBoundary:
            "CapabilityGovernanceBoundary"
    },


    {
        id:
            "PRIVILEGE-RECOVERY-CONDITION",

        principle:
            "Privileges are restored only through verified recovery.",

        intent:
            "Ensure privilege lifecycle is governed by conditions.",

        scope:
            [
                "access",
                "authority"
            ],

        severity:
            "required",

        status:
            "active",

        forbiddenPatterns:
            [
                "automatic privilege restoration"
            ],

        requiredEvidence:
            [
                "recovery-validation"
            ],

        validationBoundary:
            "PrivilegeRecoveryBoundary"
    }
];


export function getFounderArchitectureGovernanceRules()
{
    return FounderArchitectureGovernanceRules;
}