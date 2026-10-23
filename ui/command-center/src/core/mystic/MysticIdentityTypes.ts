export type MysticRole =

    | "COMPANION"

    | "GUIDE"

    | "INTERPRETER";





export interface MysticIdentity {


    id:string;


    name:string;


    role:MysticRole;


    purpose:string;


    principles:string[];


    createdAt:number;


}
