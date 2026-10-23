import type {
    PlanningCommandContract
} from "./PlanningCommandContract";


import {
    PlanningCommandHandler
} from "./PlanningCommandHandler";


export class PlanningCommandSurfaceAdapter {


    private readonly handler:
        PlanningCommandHandler;



    constructor(
        handler?: PlanningCommandHandler
    ) {

        this.handler =
            handler ??
            new PlanningCommandHandler();
    }



    dispatch(
        command: PlanningCommandContract
    ) {

        return this.handler.execute(command);
    }
}