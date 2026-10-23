export interface CouncilDecision {

    id: string;

    decision: string;

    reason: string;

    timestamp: number;

}


export class CouncilDecisionHistory {


    private decisions: CouncilDecision[] = [];


    record(
        decision: CouncilDecision
    ) {

        this.decisions.push(
            decision
        );

    }


    history() {

        return this.decisions;

    }


    latest() {

        return this.decisions[
            this.decisions.length - 1
        ];

    }


}
