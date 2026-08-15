import type {
    MysticOSDeliberationOutcome,
    MysticOSDeliberationSession
} from "./MysticOSArchitectDeliberation";

export interface MysticOSDeliberationEvidence {

    sessionId:string;

    pairId:string;

    outcome:MysticOSDeliberationOutcome;

    statementCount:number;

    dissentPresent:boolean;

    sealed:boolean;

    generatedAt:number;

}

export class MysticOSDeliberationEvidenceFactory {

    create(
        session:MysticOSDeliberationSession
    ):MysticOSDeliberationEvidence {

        if (
            !session.sealed ||
            !session.outcome
        ){

            throw new Error(
                "Only completed deliberations can produce governance evidence."
            );

        }

        return {

            sessionId:
                session.sessionId,

            pairId:
                session.pairId,

            outcome:
                session.outcome,

            statementCount:
                session.statements.length,

            dissentPresent:
                session.outcome ===
                    "DISSENT",

            sealed:
                true,

            generatedAt:
                Date.now()

        };

    }

}
