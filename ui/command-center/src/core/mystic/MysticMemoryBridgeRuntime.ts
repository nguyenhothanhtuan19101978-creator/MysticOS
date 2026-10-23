import type {

    MysticMemoryRecord

}
from "./MysticMemoryTypes";



import type {

    MysticMemoryBridge

}
from "./MysticMemoryBridgeTypes";





export class MysticMemoryBridgeRuntime

implements MysticMemoryBridge {



    readonly id:string;


    private memories:

        MysticMemoryRecord[] = [];





    constructor(

        id:string

    ){

        this.id = id;

    }





    save(

        memory:MysticMemoryRecord

    ):void {


        this.memories.push(memory);


    }





    recall(

        context:string

    ):MysticMemoryRecord[] {


        return this.memories.filter(

            memory =>

                memory.context.includes(context)

        );


    }


}





export const mysticMemoryBridgeRuntime =

    new MysticMemoryBridgeRuntime(

        "mystic-memory-bridge-runtime"

    );
