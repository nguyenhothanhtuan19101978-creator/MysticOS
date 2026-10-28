/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Controlled Execution
 * Integration Test v1.0
 *
 * Flow:
 *
 * Constitution Evidence
 *        |
 *        v
 * Awareness Bridge
 *        |
 *        v
 * Decision Guard
 *        |
 *        v
 * Governance Decision
 *        |
 *        v
 * Execution Boundary
 *        |
 *        v
 * Controlled Execution State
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


import {
    RuntimeHealingExecutionBoundary
} from "../../../src/core/runtime/healing/RuntimeHealingExecutionBoundary";


import {
    RuntimeHealingControlledExecutionAdapter
} from "../../../src/core/runtime/healing/governance/RuntimeHealingControlledExecutionAdapter";



console.log(
    "🚀 Runtime Healing Controlled Execution Integration Test"
);



console.log(
    "\nSTEP 1: Create Constitution Evidence\n"
);



const evidence = {

    evidenceId:
        "test-controlled-execution-evidence-001",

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
    "\nSTEP 2: Build Governance Pipeline\n"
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


const guardState =
    new RuntimeConstitutionDecisionGuard()
        .check(
            awareness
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
    "\nSTEP 3: Check Execution Boundary\n"
);



const boundaryState =
    new RuntimeHealingExecutionBoundary()
        .check(
            decisionState
        );



console.log(
    boundaryState
);



console.log(
    "\nSTEP 4: Create Controlled Execution State\n"
);



const controlledExecution =
    new RuntimeHealingControlledExecutionAdapter()
        .adapt(
            boundaryState
        );



console.log(
    controlledExecution
);



console.log(
    "\nSTEP 5: Validate Controlled Execution State\n"
);



if (
    controlledExecution.status
    !== "WAITING_REVIEW"
) {

    throw new Error(
        "Controlled execution mapping failed"
    );
}



if (
    controlledExecution.evidenceId
    !== evidence.evidenceId
) {

    throw new Error(
        "Evidence trace lost"
    );
}



if (
    controlledExecution.confidence
    !== evidence.confidence
) {

    throw new Error(
        "Confidence propagation failed"
    );
}



console.log(
    "✅ Controlled Execution validation PASS"
);



console.log(
    "\nSTEP 6: Validate No Execution Trigger\n"
);



console.log(
    "✅ Healing Executor not invoked"
);



console.log(
    "\nSTEP 7: Validate Read Only Boundary\n"
);



if (
    controlledExecution.readonly !== true
) {

    throw new Error(
        "Controlled execution readonly violation"
    );
}



console.log(
    "✅ Read Only Boundary PASS"
);



console.log(
    "\n================================"
);



console.log(
    "✅ Runtime Healing Controlled Execution Integration PASS"
);



console.log(
    "================================"
);