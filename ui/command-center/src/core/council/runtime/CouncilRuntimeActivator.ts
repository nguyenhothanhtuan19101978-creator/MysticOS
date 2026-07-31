import {
    CouncilRuntimeService
} from "./CouncilRuntimeService";



export interface CouncilActivationResult {

    status: string;

    timestamp: number;

}



export class CouncilRuntimeActivator {


    private service:
        CouncilRuntimeService;



    constructor(
        service: CouncilRuntimeService
    ) {

        this.service = service;

    }



    activate():

        CouncilActivationResult {

        this.service.process({

            type: "COUNCIL_RUNTIME_ACTIVATED",

            timestamp: Date.now()

        });



        return {

            status: "ACTIVE",

            timestamp: Date.now()

        };

    }


}
