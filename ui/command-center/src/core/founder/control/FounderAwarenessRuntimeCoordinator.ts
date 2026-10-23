import type { FounderDashboardState }
from "./FounderAwarenessDashboardState";

import type { FounderWorkspaceAwarenessView }
from "./FounderAwarenessWorkspaceAdapter";

import { FounderAwarenessWorkspaceAdapter }
from "./FounderAwarenessWorkspaceAdapter";


export class FounderAwarenessRuntimeCoordinator {


    getWorkspaceState(
        state: FounderDashboardState
    ): FounderWorkspaceAwarenessView {


        return FounderAwarenessWorkspaceAdapter.adapt(
            state
        );
    }
}
