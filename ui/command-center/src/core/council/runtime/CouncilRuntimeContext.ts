export interface CouncilRuntimeContextData {

    runtimeStatus: string;

    architectureHealth: string;

    lastCheckpoint: string;

    timestamp: number;

}


export class CouncilRuntimeContext {


    private context:
        CouncilRuntimeContextData;



    constructor() {

        this.context = {

            runtimeStatus: "INITIALIZING",

            architectureHealth: "UNKNOWN",

            lastCheckpoint: "NONE",

            timestamp: Date.now()

        };

    }



    update(
        data: Partial<CouncilRuntimeContextData>
    ) {

        this.context = {

            ...this.context,

            ...data,

            timestamp: Date.now()

        };

    }



    get() {

        return this.context;

    }


}
