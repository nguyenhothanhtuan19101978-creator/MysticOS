export type MysticMemoryType =

    | "INTERACTION"

    | "OBSERVATION"

    | "REFLECTION"

    | "MILESTONE";





export interface MysticMemoryRecord {


    id:string;


    type:MysticMemoryType;


    context:string;


    summary:string;


    importance:number;


    createdAt:number;


}
