import type {

    MysticMemoryRecord

}
from "./MysticMemoryTypes";





export interface MysticContextRecall {


    id:string;


    recall(

        context:string

    ):MysticMemoryRecord[];


}
