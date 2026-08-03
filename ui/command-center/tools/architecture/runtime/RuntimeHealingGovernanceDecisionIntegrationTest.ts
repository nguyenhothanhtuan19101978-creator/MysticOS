/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Governance Decision
 * Integration Test v1.0
 *
 * Flow:
 *
 * Constitution Evidence
 *        |
 *        v
 * Constitution Awareness
 *        |
 *        v
 * Decision Guard
 *        |
 *        v
 * Governance Decision Adapter
 *        |
 *        v
 * Governance Decision State
 *
 * Boundary:
 * READ ONLY
 */


import {
    ConstitutionInterpretationService
} from "../../../src/core/constitution/intelligence/ConstitutionInterpretationService";


import {
    ConstitutionReasoningService
} from "../../../src/core/constitution/reasoning/ConstitutionReasoningService";


import {
    ConstitutionGovernanceObservationService
} from "../../../src/core/constitution/observation/ConstitutionGovernanceObservationService";


import {
    ConstitutionAuditTimelineService
} from "../../../src/core/constitution/audit/ConstitutionAuditTimelineService";


import {
    ConstitutionCommandService
} from "../../../src/core/constitution/command/ConstitutionCommandService";


import {
    ConstitutionQueryService
} from "../../../src/core/constitution/query/ConstitutionQueryService";


import {
    ConstitutionDashboardAdapter
} from "../../../src/core/constitution/dashboard/ConstitutionDashboardAdapter";


import {
    RuntimeConstitutionAwarenessBridge
} from "../../../src/core/runtime/constitution/RuntimeConstitutionAwarenessBridge";


import {
    RuntimeConstitutionDecisionGuard
} from "../../../src/core/runtime/constitution/RuntimeConstitutionDecisionGuard";


import {
    RuntimeHealingGovernanceDecisionAdapter
} from "../../../src/core/runtime/governance/RuntimeHealingGovernanceDecisionAdapter";



console.log(
    "🚀 Runtime Healing Governance Decision Integration Test"
);



console.log(
    "\nSTEP 1: Create Constitution Condition\n"
);



const evidence = {

    evidenceId:
        "test-governance-decision-evidence-001",

    status:
        "CRITICAL",

    confidence:
        0.45,

    timestamp:
        Date.now()
};



const insight =
    new ConstitutionInterpretationService()
        .interpret(
            evidence
        );


const reasoning =
    new ConstitutionReasoningService()
        .reason(
            insight
        );


const observation =
    new ConstitutionGovernanceObservationService()
        .createObservation(
            insight,
            reasoning
        );



console.log(
    observation
);



console.log(
    "\nSTEP 2: Build Runtime Awareness\n"
);



const auditTimeline =
    new ConstitutionAuditTimelineService();


auditTimeline.appendObservation(
    observation
);


const queryResult =
    new ConstitutionQueryService(
        new ConstitutionCommandService(
            auditTimeline
        )
    )
    .queryState();


const dashboardState =
    new ConstitutionDashboardAdapter()
        .adapt(
            queryResult
        );


const awareness =
    new RuntimeConstitutionAwarenessBridge()
        .observe(
            dashboardState
        );



console.log(
    awareness
);



console.log(
    "\nSTEP 3: Run Constitution Guard\n"
);



const guardState =
    new RuntimeConstitutionDecisionGuard()
        .check(
            awareness
        );



console.log(
    guardState
);



console.log(
    "\nSTEP 4: Create Governance Decision\n"
);



const decisionState =
    new RuntimeHealingGovernanceDecisionAdapter()
        .adapt(
            guardState
        );



console.log(
    decisionState
);



console.log(
    "\nSTEP 5: Validate Governance Decision\n"
);



if (
    decisionState.status
    !== "REVIEW_REQUIRED"
) {

    throw new Error(
        "Governance decision mapping failed"
    );
}



if (
    decisionState.evidenceId
    !== evidence.evidenceId
) {

    throw new Error(
        "Evidence trace lost"
    );
}



if (
    decisionState.confidence
    !== evidence.confidence
) {

    throw new Error(
        "Confidence propagation failed"
    );
}



console.log(
    "✅ Governance Decision validation PASS"
);



console.log(
    "\nSTEP 6: Validate Read Only Boundary\n"
);



if (
    decisionState.readonly !== true
) {

    throw new Error(
        "Governance decision readonly violation"
    );
}



console.log(
    "✅ Read Only Boundary PASS"
);



console.log(
    "\n================================"
);



console.log(
    "✅ Runtime Healing Governance Decision Integration PASS"
);



console.log(
    "================================"
);