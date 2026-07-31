import {
    RuntimeState
} from "./RuntimeState";


export interface LifecycleTransition {

    from: RuntimeState;

    to: RuntimeState;

    timestamp: Date;

}



export class LifecycleManager {


    private state:
        RuntimeState =
        RuntimeState.CREATED;



    private history:
        LifecycleTransition[] = [];




    getState():

        RuntimeState {

        return this.state;

    }




    setState(
        next: RuntimeState
    ): void {


        if(
            !this.canTransition(
                this.state,
                next
            )
        ){

            throw new Error(
                `Invalid lifecycle transition: ${this.state} -> ${next}`
            );

        }



        this.history.push({

            from:
                this.state,

            to:
                next,

            timestamp:
                new Date()

        });



        this.state =
            next;


    }





    private canTransition(

        from:
            RuntimeState,

        to:
            RuntimeState

    ): boolean {


        const transitions:

        Record<
            RuntimeState,
            RuntimeState[]
        > = {



            [RuntimeState.CREATED]:

                [
                    RuntimeState.INITIALIZING
                ],



            [RuntimeState.INITIALIZING]:

                [
                    RuntimeState.RUNNING
                ],



            [RuntimeState.RUNNING]:

                [
                    RuntimeState.STOPPING
                ],



            [RuntimeState.STOPPING]:

                [
                    RuntimeState.STOPPED
                ],



            [RuntimeState.STOPPED]:

                [],

        };



        return transitions[from]
            ?.includes(to)
            ?? false;


    }





    getHistory():

        LifecycleTransition[] {

        return [
            ...this.history
        ];

    }



    reset():

        void {

        this.state =
            RuntimeState.CREATED;


        this.history = [];

    }


}

