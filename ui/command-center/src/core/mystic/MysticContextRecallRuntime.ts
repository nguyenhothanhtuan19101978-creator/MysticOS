import type {

    MysticMemoryRecord

}
from "./MysticMemoryTypes";



import type {

    MysticContextRecall

}
from "./MysticContextRecallTypes";



import {

    mysticMemoryBridgeRuntime

}
from "./MysticMemoryBridgeRuntime";





export class MysticContextRecallRuntime

implements MysticContextRecall {



    readonly id:string;





    constructor(

        id:string

    ){

        this.id = id;

    }





    recall(

        context:string

    ):MysticMemoryRecord[] {


        return mysticMemoryBridgeRuntime.recall(

            context

        );


    }


}





export const mysticContextRecallRuntime =

    new MysticContextRecallRuntime(

        "mystic-context-recall-runtime"

    );
