export interface FounderCommandEvolutionMemory {

    commandId: string;

    history: string[];

    lastEvolution: string;

    timestamp: number;

}



export class FounderCommandIntelligenceEvolutionMemory {


    static remember(
        commandId: string,
        evolution: string[]
    ): FounderCommandEvolutionMemory {


        return {

            commandId,

            history:
                evolution,

            lastEvolution:
                evolution[evolution.length - 1] ?? "INITIAL",

            timestamp:
                Date.now()

        };

    }

}
