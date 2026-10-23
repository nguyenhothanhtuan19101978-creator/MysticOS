import type {
    ExecutionCommandContract
} from "./ExecutionCommandContract";


import {
    ExecutionCommandHandler
} from "./ExecutionCommandHandler";



export class ExecutionCommandSurfaceAdapter {


    private readonly handler:
        ExecutionCommandHandler;



    constructor(
        handler?: ExecutionCommandHandler
    ) {

        this.handler =
            handler ??
            new ExecutionCommandHandler();
    }



    dispatch(
        command: ExecutionCommandContract
    ) {

        return this.handler.execute(command);
    }
}