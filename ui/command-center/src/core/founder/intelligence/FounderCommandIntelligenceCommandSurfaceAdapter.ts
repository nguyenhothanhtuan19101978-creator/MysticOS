import type {
    FounderCommandIntelligenceRuntimeDecision
}
from "./FounderCommandIntelligenceRuntimeBridge";


export interface FounderCommandIntelligenceSurfaceState {

    commandId: string;

    status: string;

    visible: boolean;

    timestamp: number;

}



export class FounderCommandIntelligenceCommandSurfaceAdapter {


    static present(
        decision: FounderCommandIntelligenceRuntimeDecision
    ): FounderCommandIntelligenceSurfaceState {


        return {

            commandId:
                decision.commandId,


            status:
                decision.executable
                    ? "READY"
                    : "BLOCKED",


            visible:
                true,


            timestamp:
                Date.now()

        };

    }

}
