import type {

    MCKAgentTask

} from "./MCKAgentTaskQueueContract";



export class MCKAgentTaskQueueEngine {



    private queue:
        MCKAgentTask[] = [];



    add(

        task:
            MCKAgentTask

    ): void {


        this.queue.push(

            task

        );


        this.queue.sort(

            (a,b)=>

                b.priority -

                a.priority

        );

    }




    next():

        MCKAgentTask | undefined {


        return this.queue.find(

            task =>

                task.status ===

                "PENDING"

        );

    }




    complete(

        taskId:
            string

    ){


        const task =

            this.queue.find(

                item =>

                    item.taskId === taskId

            );



        if(task){

            task.status =
                "COMPLETED";

        }

    }




    getAll(){

        return this.queue;

    }

}