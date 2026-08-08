import {

    MCKAgentTaskQueueEngine

} from "../MCKAgentTaskQueueEngine";



export class MCKAgentTaskQueueTest {


    run(){


        const queue =

            new MCKAgentTaskQueueEngine();



        queue.add({

            taskId:
                "TASK-001",


            mckId:
                "MCK-AUTO-018.2",


            step:
                "TASK_QUEUE",


            priority:
                10,


            status:
                "PENDING",


            createdAt:
                Date.now()

        });



        const next =

            queue.next();



        return {


            success:

                next?.taskId ===

                "TASK-001",


            step:

                next?.step

        };

    }

}