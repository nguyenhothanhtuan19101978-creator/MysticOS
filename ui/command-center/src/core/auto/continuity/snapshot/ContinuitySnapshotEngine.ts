import type { ProjectContinuityContract }
    from "../contract/ProjectContinuityContract";

import type { ContinuitySnapshot }
    from "./ContinuitySnapshot";


export class ContinuitySnapshotEngine {

    private readonly contract:
        ProjectContinuityContract;


    constructor(
        contract: ProjectContinuityContract
    ) {
        this.contract = contract;
    }


    createSnapshot(): ContinuitySnapshot {

        const state =
            this.contract.capture();


        return {
            id:
                crypto.randomUUID(),

            createdAt:
                new Date().toISOString(),

            projectState:
                state,

            metadata: {
                source: "MACHINE",
                version: "0.1"
            }
        };
    }


    validateSnapshot(
        snapshot: ContinuitySnapshot
    ): boolean {

        return (
            snapshot.metadata.version === "0.1"
        );
    }

}