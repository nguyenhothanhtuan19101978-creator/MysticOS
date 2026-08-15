import type {
    MysticOSArchitectFeedbackEvent
} from "./MysticOSArchitectFeedbackEvent";

export class MysticOSArchitectFeedbackRegistry {

    private readonly events =
        new Map<
            string,
            MysticOSArchitectFeedbackEvent
        >();

    register(
        event:MysticOSArchitectFeedbackEvent
    ){

        if (
            !event.sealed
        ){

            throw new Error(
                "Only sealed feedback may be registered."
            );

        }

        this.events.set(
            event.feedbackId,
            event
        );

        return event;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.events.values()
        ].filter(
            event =>
                event.pairId ===
                pairId
        );

    }

    getRejected(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            event =>
                event.outcome ===
                "REJECTED"
        );

    }

    getModified(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            event =>
                event.outcome ===
                "MODIFIED"
        );

    }

    getEscalated(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            event =>
                event.outcome ===
                "ESCALATED"
        );

    }

}
