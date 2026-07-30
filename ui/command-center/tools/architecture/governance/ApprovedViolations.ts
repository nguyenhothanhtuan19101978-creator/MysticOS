export interface ApprovedViolation {

    id:string;

    ruleId:string;

    sourceLayer:string;

    targetLayer:string;

    reason:string;

    approvedBy:string;

    approvedDate:string;

}


export const APPROVED_VIOLATIONS:
ApprovedViolation[] =
[

    {
        id:
        "ARCH-EXCEPTION-001",

        ruleId:
        "RULE_CORE_TO_INTELLIGENCE",

        sourceLayer:
        "core",

        targetLayer:
        "intelligence",

        reason:
        "Approved Memory Supervisor integration from Runtime Intelligence architecture",

        approvedBy:
        "MysticOS Council",

        approvedDate:
        "2026-07-30"
    },


    {
        id:
        "ARCH-EXCEPTION-002",

        ruleId:
        "RULE_CORE_TO_INTELLIGENCE",

        sourceLayer:
        "core",

        targetLayer:
        "intelligence",

        reason:
        "Approved Memory Consolidation integration from Runtime Intelligence architecture",

        approvedBy:
        "MysticOS Council",

        approvedDate:
        "2026-07-30"
    }

];
