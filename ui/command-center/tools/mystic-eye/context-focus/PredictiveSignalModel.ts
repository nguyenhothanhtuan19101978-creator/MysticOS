export interface PredictiveSignal {

    signal: string;

    confidence: number;

    timestamp: number;

}


export class PredictiveSignalModel {


    create(signal: string): PredictiveSignal {

        return {

            signal,

            confidence: 0.5,

            timestamp: Date.now()

        };

    }


}
