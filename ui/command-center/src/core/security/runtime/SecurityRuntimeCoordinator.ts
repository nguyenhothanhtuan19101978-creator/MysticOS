import type {
    SecurityEventRecord
}
from "../events/SecurityEventTypes";


import {
    threatSignalAnalyzer
}
from "../events/ThreatSignalAnalyzer";


import {
    threatGovernanceBridgeService
}
from "../governance/ThreatGovernanceBridgeService";


import {
    securityResponsePlanner
}
from "../response/SecurityResponsePlanner";


import {
    runtimeEnforcementBridge
}
from "../response/RuntimeEnforcementBridge";


import {
    securityAuditTimelineRegistry
}
from "../audit/SecurityAuditTimelineRegistry";





export class SecurityRuntimeCoordinator {



    process(

        event:SecurityEventRecord

    ){



        securityAuditTimelineRegistry.record({

            id:
                crypto.randomUUID(),

            type:
                "SECURITY_EVENT",

            sourceId:
                event.id,

            description:
                event.description,

            timestamp:
                Date.now(),

            payload:
                event

        });





        const signal =

            threatSignalAnalyzer.analyze(

                event

            );





        securityAuditTimelineRegistry.record({

            id:
                crypto.randomUUID(),

            type:
                "THREAT_SIGNAL",

            sourceId:
                signal.id,

            description:
                signal.description,

            timestamp:
                Date.now(),

            payload:
                signal

        });





        const reviewRequest =

            threatGovernanceBridgeService
                .createReviewRequest(

                    signal

                );





        securityAuditTimelineRegistry.record({

            id:
                crypto.randomUUID(),

            type:
                "GOVERNANCE_REVIEW",

            sourceId:
                reviewRequest.id,

            description:
                "Security governance review created",

            timestamp:
                Date.now(),

            payload:
                reviewRequest

        });





        const decision = {


            id:
                crypto.randomUUID(),


            reviewRequest,


            status:
                "DEFERRED" as const,


            rationale:
                "Awaiting governance decision",
            scope:
    reviewRequest.scope,

            decidedAt:
                Date.now()


        };





        const responsePlan =

            securityResponsePlanner.createPlan(

                decision

            );





        securityAuditTimelineRegistry.record({

            id:
                crypto.randomUUID(),

            type:
                "RESPONSE_PLAN",

            sourceId:
                responsePlan.id,

            description:
                "Security response plan generated",

            timestamp:
                Date.now(),

            payload:
                responsePlan

        });
        const enforcementRequest = {

            id:
                crypto.randomUUID(),

            responsePlan,

            status:
                responsePlan.approved
                    ? "AUTHORIZED" as const
                    : "BLOCKED" as const,

            requestedAt:
                Date.now()

        };

        const actionEvent =
            runtimeEnforcementBridge
                .createActionEvent(
                    enforcementRequest
                );

        if (
            enforcementRequest.status ===
            "AUTHORIZED"
        ) {

            runtimeEnforcementBridge
                .dispatchAction(
                    actionEvent
                );

        }

        securityAuditTimelineRegistry.record({

            id:
                crypto.randomUUID(),

            type:
                "RUNTIME_ACTION",

            sourceId:
                actionEvent.id,

            description:
                enforcementRequest.status ===
                "AUTHORIZED"
                    ? "Runtime security action authorized"
                    : "Runtime security action blocked pending governance",

            timestamp:
                Date.now(),

            payload:
                actionEvent

        });





        return {


            event,

            signal,

            reviewRequest,

            decision,

            responsePlan,

            enforcementRequest,

            actionEvent


        };


    }


}





export const securityRuntimeCoordinator =

    new SecurityRuntimeCoordinator();


