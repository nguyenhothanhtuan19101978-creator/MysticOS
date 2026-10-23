export interface FounderCommandIntelligenceState {

    commandId: string;

    state: string;

    version: number;

    timestamp: number;

}



export class FounderCommandIntelligenceStateSynchronization {


    static synchronize(
        commandId: string,
        state: string,
        version: number
    ): FounderCommandIntelligenceState {


        return {

            commandId,

            state,

            version,

            timestamp:
                Date.now()

        };

    }

}
