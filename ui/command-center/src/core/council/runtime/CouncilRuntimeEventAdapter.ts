import {
    CouncilRuntimeService
} from "./CouncilRuntimeService";


import type {
    CouncilRuntimeEvent
} from "./CouncilRuntimeBridge";



export class CouncilRuntimeEventAdapter {


    private service:
        CouncilRuntimeService;



    constructor(
        service: CouncilRuntimeService
    ) {

        this.service = service;

    }



    handle(
        event: CouncilRuntimeEvent
    ) {

        this.service.process(
            event
        );

    }


}
