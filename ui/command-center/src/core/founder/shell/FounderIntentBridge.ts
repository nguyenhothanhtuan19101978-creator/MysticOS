import type { FounderCommand } from "../authority/FounderCommand";

export interface FounderIntent {

    intent: string;

    timestamp: number;
}

export class FounderIntentBridge {

    static createCommand(
        founderId: string,
        intent: FounderIntent
    ): FounderCommand {

        return {

            id: crypto.randomUUID(),

            type: "REQUEST",

            intent: intent.intent,

            issuedBy: founderId,

            authorityLevel: "STRATEGIC",

            timestamp: intent.timestamp
        };
    }
}
