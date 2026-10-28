export interface DecisionSupportSignal {

    signal: string;

    confidence: number;

    priority: string;

}


export class DecisionSupportSignalFactory {


    create(
        signal: string,
        priority: string
    ): DecisionSupportSignal {

        return {

            signal,

            confidence: 0.5,

            priority

        };

    }


}
