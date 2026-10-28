/**
 * MysticOS Runtime Healing
 *
 * Runtime Constitution Decision Guard
 * Integration Test v1.0
 *
 * Flow:
 *
 * Constitution Observation
 *        |
 *        v
 * Dashboard State
 *        |
 *        v
 * Runtime Awareness
 *        |
 *        v
 * Decision Guard
 *        |
 *        v
 * Guard State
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



console.log(
    "🚀 Runtime Healing Constitution Decision Guard Integration Test"
);



console.log(
    "\nSTEP 1: Create Constitution Condition\n"
);



const evidence = {

    evidenceId:
        "test-decision-guard-evidence-001",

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


const dashboardState =
    new ConstitutionDashboardAdapter()
        .adapt(
            new ConstitutionQueryService(
                new ConstitutionCommandService(
                    auditTimeline
                )
            )
            .queryState()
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
    "\nSTEP 3: Run Decision Guard\n"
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
    "\nSTEP 4: Validate Guard Result\n"
);



if (
    guardState.status
    !== "REVIEW_REQUIRED"
) {

    throw new Error(
        "Guard status mapping failed"
    );
}



if (
    guardState.evidenceId
    !== evidence.evidenceId
) {

    throw new Error(
        "Evidence trace lost"
    );
}



if (
    guardState.confidence
    !== evidence.confidence
) {

    throw new Error(
        "Confidence propagation failed"
    );
}



console.log(
    "✅ Guard State validation PASS"
);



console.log(
    "\nSTEP 5: Validate Read Only Boundary\n"
);



if (
    guardState.readonly !== true
) {

    throw new Error(
        "Guard readonly boundary violated"
    );
}



console.log(
    "✅ Read Only Boundary PASS"
);



console.log(
    "\n================================"
);



console.log(
    "✅ Constitution Decision Guard Integration PASS"
);



console.log(
    "================================"
);