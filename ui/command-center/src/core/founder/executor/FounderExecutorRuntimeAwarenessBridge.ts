export interface FounderExecutorAwarenessSignal {

    awarenessId: string;

    commandId: string;

    observation: string;

    timestamp: number;

}



export class FounderExecutorRuntimeAwarenessBridge {



    private static signals:
        FounderExecutorAwarenessSignal[] = [];



    static publish(

        commandId: string,

        observation: string

    ): FounderExecutorAwarenessSignal {



        const signal: FounderExecutorAwarenessSignal = {

            awarenessId:
                crypto.randomUUID(),

            commandId,

            observation,

            timestamp:
                Date.now()

        };



        this.signals.push(
            signal
        );



        return signal;

    }



    static list():

        FounderExecutorAwarenessSignal[] {


        return [
            ...this.signals
        ];

    }

}
