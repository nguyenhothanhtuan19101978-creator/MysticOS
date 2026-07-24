// src/core/governance-execution/GovernanceExecutionEngine.ts


import {

    ActionExecutor

}

from "./ActionExecutor";


import type {

    ExecutionTask

}

from "./ExecutionTask";





export class GovernanceExecutionEngine {



private executor:

ActionExecutor;





constructor(){


    this.executor =

        new ActionExecutor();


}





run(

    task:ExecutionTask

){


    return this.executor.execute(

        task

    );


}





}