import {
    createSpatialBinding
} from "../binding/MysticSpatialBindingAdapter";

import {
    getMysticBrainSnapshot
} from "./MysticBrainSnapshotProvider";

export function getMysticSpatialData() {
    const brain = getMysticBrainSnapshot();

    return createSpatialBinding({
        runtime: {
            status: brain.runtime.status,
            health: brain.runtime.health,
            lifecycle: brain.runtime.lifecycle,
            services: brain.runtime.services,
            worlds: brain.runtime.worlds,
            currentWorld: brain.runtime.currentWorld
        },

        intelligence: {
            state: brain.intelligence.state,
            confidence: brain.intelligence.confidence,
            observations: brain.intelligence.observations,
            approved: brain.intelligence.approved,
            rejected: brain.intelligence.rejected
        },

        constitution: {
            state: brain.governance.state,
            evidence: brain.governance.evidence,
            approved: brain.governance.approved
        }
    });
}
