/**
 * MysticOS Architecture Intelligence
 *
 * Architecture Scheduler
 *
 * Periodic architecture refresh trigger.
 *
 * MCK-019.C.6.6.2.4
 */


export class ArchitectureScheduler {



    private timer:
    ReturnType<typeof setInterval>
    |
    null = null;







    start(
        callback:()=>void,
        interval:number = 60000
    ){


        this.stop();



        this.timer =
            setInterval(
                callback,
                interval
            );


    }







    stop(){


        if(
            this.timer
        ){

            clearInterval(
                this.timer
            );


            this.timer = null;

        }


    }



}