import type {
    MysticOSArchitectFeedbackEvent
} from "./MysticOSArchitectFeedbackEvent";

export interface MysticOSArchitectPairFeedback {

    pairId:string;

    feedbackCount:number;

    accepted:number;

    modified:number;

    rejected:number;

    escalated:number;

    latestOutcome:
        "ACCEPTED"
        | "MODIFIED"
        | "REJECTED"
        | "ESCALATED"
        | null;

    learningSignals:string[];

}

export class MysticOSArchitectPairFeedbackAdapter {

    summarize(
        pairId:string,
        events:MysticOSArchitectFeedbackEvent[]
    ):MysticOSArchitectPairFeedback {

        const relevant =
            events.filter(
                event =>
                    event.pairId ===
                    pairId
            );

        const latest =
            relevant[
                relevant.length - 1
            ];

        return {

            pairId,

            feedbackCount:
                relevant.length,

            accepted:
                relevant.filter(
                    event =>
                        event.outcome ===
                        "ACCEPTED"
                ).length,

            modified:
                relevant.filter(
                    event =>
                        event.outcome ===
                        "MODIFIED"
                ).length,

            rejected:
                relevant.filter(
                    event =>
                        event.outcome ===
                        "REJECTED"
                ).length,

            escalated:
                relevant.filter(
                    event =>
                        event.outcome ===
                        "ESCALATED"
                ).length,

            latestOutcome:
                latest?.outcome ??
                null,

            learningSignals:
                relevant.flatMap(
                    event =>
                        event.learningSignals
                )

        };

    }

}
