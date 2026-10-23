export interface FounderIntentInput {

    founderId: string;

    intent: string;

    authorityLevel:
        | "STRATEGIC"
        | "OPERATIONAL";

    timestamp: number;
}



export interface FounderCommandGenesis {

    commandId: string;

    issuedBy: string;

    intent: string;

    authorityLevel: string;

    createdAt: number;
}



export class FounderIntentCommandGenesis {



    static create(
        input: FounderIntentInput
    ): FounderCommandGenesis {


        return {

            commandId:
                crypto.randomUUID(),

            issuedBy:
                input.founderId,

            intent:
                input.intent,

            authorityLevel:
                input.authorityLevel,

            createdAt:
                Date.now()
        };
    }
}
