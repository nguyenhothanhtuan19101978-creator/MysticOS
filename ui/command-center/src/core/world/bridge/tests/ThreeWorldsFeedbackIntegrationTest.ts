import {
    MachineExecutionEvidenceAdapter
} from "../../machine/evidence/MachineExecutionEvidenceAdapter";


import {
    ExecutionFeedbackEventGenerator
} from "../ExecutionFeedbackEventGenerator";


import {
    WorldSynchronizationService
} from "../WorldSynchronizationService";


import {
    ExecutionEvidenceValidationGate
} from "../../validation/ExecutionEvidenceValidationGate";



export class ThreeWorldsFeedbackIntegrationTest {


    run() {


        const evidenceAdapter =
            new MachineExecutionEvidenceAdapter();


        const feedbackGenerator =
            new ExecutionFeedbackEventGenerator();


        const syncService =
            new WorldSynchronizationService();


        const validationGate =
            new ExecutionEvidenceValidationGate();



        const runtimeResult = {

            executionId:
                "EXEC-001",


            actionType:
                "AGENT_RUNTIME_ACTION",


            target:
                "AgentExecutionRuntime",


            status:
                "SUCCESS" as const,


            output:
                {
                    completed: true
                },


            decisionId:
                "DECISION-001",


            approved:
                true

        };



        const evidence =
            evidenceAdapter.createEvidence(
                runtimeResult
            );



        const validation =
            validationGate.validate(
                evidence
            );



        const event =
            feedbackGenerator.createEvent(
                evidence
            );



        const synchronization =
            syncService.synchronize(
                event
            );



        return {

            validation,

            eventCreated:
                !!event.eventId,


            synchronized:
                synchronization.synchronized,


            updatedWorlds:
                synchronization.updatedWorlds

        };

    }

}