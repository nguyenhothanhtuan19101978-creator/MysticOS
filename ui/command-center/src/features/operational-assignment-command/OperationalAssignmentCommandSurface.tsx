import { useSyncExternalStore } from "react";

import { operationalAssignmentRuntime } from "../../core/integration/excel/operation/OperationalAssignmentApplicationRuntime";
import { AssignmentBoard } from "./components/AssignmentBoard";
import { AssignmentEditor } from "./components/AssignmentEditor";
import { ResourceAllocationPanel } from "./components/ResourceAllocationPanel";
import { JourneyTimeline } from "./components/JourneyTimeline";
import { AssignmentEvidencePanel } from "./components/AssignmentEvidencePanel";

export function OperationalAssignmentCommandSurface() {
    useSyncExternalStore(
        operationalAssignmentRuntime.subscribe,
        operationalAssignmentRuntime.getRevision,
        operationalAssignmentRuntime.getRevision
    );

    const assignments = operationalAssignmentRuntime.getAssignments();

    return (
        <main>
            <AssignmentBoard assignments={assignments} />
            <AssignmentEditor />
            <ResourceAllocationPanel />
            <JourneyTimeline />
            <AssignmentEvidencePanel />
        </main>
    );
}
