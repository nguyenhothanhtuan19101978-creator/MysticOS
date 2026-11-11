import type {
    OperationalAssignmentRealitySyncContract
}
from "./contracts/OperationalAssignmentRealitySyncContract";

import type {
    OperationalAssignmentRealityState
}
from "./contracts/OperationalAssignmentRealityContract";

import { OperationalAssignmentRealityRegistry }
    from "./OperationalAssignmentRealityRegistry";

import { OperationalAssignmentEvidenceBuilder }
    from "../evidence/OperationalAssignmentEvidenceBuilder";

import { OperationalAssignmentEvidenceStore }
    from "../evidence/OperationalAssignmentEvidenceStore";


export class OperationalAssignmentRealitySyncEngine
    implements OperationalAssignmentRealitySyncContract {


    private readonly registry:
        OperationalAssignmentRealityRegistry;

    private readonly evidenceBuilder:
        OperationalAssignmentEvidenceBuilder;

    private readonly evidenceStore:
        OperationalAssignmentEvidenceStore;


    constructor(

        registry:
            OperationalAssignmentRealityRegistry,

        evidenceBuilder:
            OperationalAssignmentEvidenceBuilder,

        evidenceStore:
            OperationalAssignmentEvidenceStore

    ) {

        this.registry = registry;

        this.evidenceBuilder =
            evidenceBuilder;

        this.evidenceStore =
            evidenceStore;

    }


    getRegistry(): OperationalAssignmentRealityRegistry {
        return this.registry;
    }

    getEvidenceBuilder(): OperationalAssignmentEvidenceBuilder {
        return this.evidenceBuilder;
    }

    getEvidenceStore(): OperationalAssignmentEvidenceStore {
        return this.evidenceStore;
    }

    async sync(
        assignmentId: string
    ) {

        const state:
            OperationalAssignmentRealityState | undefined =
                this.registry.getRealityState(
                    assignmentId
                );


        if (!state) {

            return {

                assignmentId,

                synchronized: false,

                realityUpdated: false,

                evidenceGenerated: false

            };

        }


        this.registry.synchronize(
            state
        );


        const evidence =
            this.evidenceBuilder.create(

                assignmentId,

                "REALITY_SYNCHRONIZED",

                [
                    "Reality synchronized",
                    `node=${state.realityNode}`,
                    `state=${state.operationalState}`,
                    `progress=${state.progress}`
                ].join(", "),

                "SYSTEM"

            );


        this.evidenceStore.append(
            evidence
        );


        return {

            assignmentId,

            synchronized: true,

            realityUpdated: true,

            evidenceGenerated: true

        };

    }

}
