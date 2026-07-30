export type FounderFeedbackType =

    | "ACCEPTED"

    | "REJECTED"

    | "MODIFIED";



export interface FounderFeedbackSignal {

    insightId: string;

    type: FounderFeedbackType;

    note: string;

    timestamp: number;
}



export class FounderIntelligenceFeedbackLoop {



    private feedbacks:
        FounderFeedbackSignal[] = [];



    record(
        signal: FounderFeedbackSignal
    ): void {


        this.feedbacks.push(
            signal
        );
    }



    history():
        FounderFeedbackSignal[] {


        return this.feedbacks;
    }
}
