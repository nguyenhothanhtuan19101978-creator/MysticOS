import type {
    MysticOSDeliberationPhase,
    MysticOSDeliberationSession,
    MysticOSDeliberationStatement,
    MysticOSDeliberationOutcome
} from "./MysticOSArchitectDeliberation";

export class MysticOSArchitectAdversarialDeliberationEngine {

    private readonly sessions =
        new Map<
            string,
            MysticOSDeliberationSession
        >();

    private readonly phaseOrder:
        MysticOSDeliberationPhase[] = [

        "CHALLENGE",
        "DEFENSE",
        "REBUTTAL",
        "FINAL_POSITION"

    ];

    register(
        session:MysticOSDeliberationSession
    ){

        if (
            session.sealed
        ){

            throw new Error(
                "A sealed deliberation session cannot be registered."
            );

        }

        this.sessions.set(
            session.sessionId,
            session
        );

        return session;

    }

    submitStatement(
        sessionId:string,
        architectId:string,
        content:string,
        evidenceIds:string[],
        confidence:number
    ){

        const session =
            this.sessions.get(
                sessionId
            );

        if (
            !session
        ){

            throw new Error(
                "Deliberation session not found."
            );

        }

        if (
            session.sealed
        ){

            throw new Error(
                "Deliberation session is sealed."
            );

        }

        if (
            !content.trim()
        ){

            throw new Error(
                "Deliberation statement cannot be empty."
            );

        }

        const statement:
            MysticOSDeliberationStatement = {

            statementId:
                sessionId +
                "-statement-" +
                (session.statements.length + 1),

            pairId:
                session.pairId,

            architectId,

            phase:
                session.currentPhase,

            content,

            evidenceIds:[
                ...evidenceIds
            ],

            confidence:
                Math.max(
                    0,
                    Math.min(
                        100,
                        confidence
                    )
                ),

            createdAt:
                Date.now()

        };

        session.statements.push(
            statement
        );

        return statement;

    }

    advance(
        sessionId:string
    ){

        const session =
            this.sessions.get(
                sessionId
            );

        if (
            !session
        ){

            throw new Error(
                "Deliberation session not found."
            );

        }

        const currentIndex =
            this.phaseOrder.indexOf(
                session.currentPhase
            );

        if (
            currentIndex ===
            this.phaseOrder.length - 1
        ){

            session.outcome =
                this.evaluateOutcome(
                    session
                );

            session.sealed =
                true;

            return session;

        }

        const currentStatements =
            session.statements.filter(
                statement =>
                    statement.phase ===
                    session.currentPhase
            );

        const architectIds =
            new Set(
                currentStatements.map(
                    statement =>
                        statement.architectId
                )
            );

        if (
            architectIds.size < 2
        ){

            throw new Error(
                "Each deliberation phase requires independent participation from both architects."
            );

        }

        session.currentPhase =
            this.phaseOrder[
                currentIndex + 1
            ];

        session.round++;

        return session;

    }

    get(
        sessionId:string
    ){

        return this.sessions.get(
            sessionId
        );

    }

    private evaluateOutcome(
        session:MysticOSDeliberationSession
    ):MysticOSDeliberationOutcome {

        const finalStatements =
            session.statements.filter(
                statement =>
                    statement.phase ===
                    "FINAL_POSITION"
            );

        if (
            finalStatements.length < 2
        ){

            return "INCONCLUSIVE";

        }

        const uniquePositions =
            new Set(
                finalStatements.map(
                    statement =>
                        statement.content.trim().toLowerCase()
                )
            );

        if (
            uniquePositions.size === 1
        ){

            return "CONSENSUS";

        }

        const confidenceValues =
            finalStatements.map(
                statement =>
                    statement.confidence
            );

        const max =
            Math.max(
                ...confidenceValues
            );

        const min =
            Math.min(
                ...confidenceValues
            );

        if (
            max - min <= 10
        ){

            return "PARTIAL_CONSENSUS";

        }

        return "DISSENT";

    }

}
