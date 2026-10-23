import { FounderWorkspaceRegistry }
from "./FounderWorkspaceRegistry";

import { FounderShellEventBus }
from "./FounderShellEventBus";

import type { FounderShellContext }
from "./FounderShellContext";


export class FounderShellRuntime {

    public context: FounderShellContext;

    public workspace: FounderWorkspaceRegistry;

    public events: FounderShellEventBus;


    constructor(
        context: FounderShellContext
    ) {

        this.context = context;

        this.workspace =
            new FounderWorkspaceRegistry();

        this.events =
            new FounderShellEventBus();
    }
}
