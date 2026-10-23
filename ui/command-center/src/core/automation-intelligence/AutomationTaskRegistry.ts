import type {

    AutomationTask

}

from "./TaskDefinition";





export class AutomationTaskRegistry {


    private tasks:

        AutomationTask[];





    constructor(){


        this.tasks = [];

    }





    register(

        task:AutomationTask

    ):void {


        this.tasks.push(

            task

        );

    }





    getAll():

        AutomationTask[] {


        return [

            ...this.tasks

        ];

    }





    clear():void {


        this.tasks = [];

    }


}





export const automationTaskRegistry =

    new AutomationTaskRegistry();

