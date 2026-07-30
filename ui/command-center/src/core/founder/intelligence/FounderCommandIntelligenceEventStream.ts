export type IntelligenceEventType =

    | "AWARENESS_EVENT"

    | "INSIGHT_EVENT"

    | "DECISION_EVENT"

    | "COMMAND_EVENT"

    | "EXECUTION_EVENT"

    | "FEEDBACK_EVENT";



export interface IntelligenceEvent {

    id: string;

    type:
        IntelligenceEventType;

    payload:
        unknown;

    timestamp:
        number;
}



export class FounderCommandIntelligenceEventStream {



    private events:
        IntelligenceEvent[] = [];



    publish(
        event: IntelligenceEvent
    ): void {


        this.events.push(
            event
        );
    }



    all():
        IntelligenceEvent[] {


        return this.events;
    }



    latest():
        IntelligenceEvent | undefined {


        return this.events
            .at(-1);
    }
}
