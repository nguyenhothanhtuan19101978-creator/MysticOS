import type {

    MysticMemoryRecord

}
from "./MysticMemoryTypes";





export interface MysticMemoryBridge {


    id:string;


    save(

        memory:MysticMemoryRecord

    ):void;


    recall(

        context:string

    ):MysticMemoryRecord[];


}
