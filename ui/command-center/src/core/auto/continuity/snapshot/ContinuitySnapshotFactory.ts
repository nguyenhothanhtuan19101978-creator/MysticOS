import {
    ContinuitySnapshotEngine
}
from "./ContinuitySnapshotEngine";

import type {
    ProjectContinuityContract
}
from "../contract/ProjectContinuityContract";


export function createContinuitySnapshotEngine(
    contract: ProjectContinuityContract
): ContinuitySnapshotEngine {

    return new ContinuitySnapshotEngine(
        contract
    );
}