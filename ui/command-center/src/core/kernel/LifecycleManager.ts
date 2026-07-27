// src/core/kernel/LifecycleManager.ts


export const LifecycleState = {


    CREATED:
        "CREATED",


    REGISTERED:
        "REGISTERED",


    INITIALIZED:
        "INITIALIZED",


    STARTING:
        "STARTING",


    RUNNING:
        "RUNNING",


    STOPPING:
        "STOPPING",


    STOPPED:
        "STOPPED",


    DISPOSED:
        "DISPOSED"


} as const;



export type LifecycleState =
    typeof LifecycleState[keyof typeof LifecycleState];





export interface LifecycleEntity {


    id:string;


    state:LifecycleState;


}





export class LifecycleManager {



    private entities:
        Map<string, LifecycleEntity>
        =
        new Map();






    register(
        id:string
    ):void{


        if(
            this.entities.has(id)
        ){

            return;

        }



        this.entities.set(
            id,
            {

                id,

                state:
                    LifecycleState.CREATED

            }

        );


    }






    transition(
        id:string,
        next:LifecycleState
    ):void{


        const entity =
            this.entities.get(id);



        if(!entity){


            throw new Error(
                `Lifecycle entity not found: ${id}`
            );

        }



        entity.state =
            next;


    }






    getState(
        id:string
    ):
    LifecycleState | undefined{


        return this.entities
            .get(id)
            ?.state;


    }






    getAll():
    LifecycleEntity[]{


        return Array.from(
            this.entities.values()
        );


    }






    remove(
        id:string
    ):void{


        this.entities.delete(
            id
        );


    }






    clear():void{


        this.entities.clear();


    }


}