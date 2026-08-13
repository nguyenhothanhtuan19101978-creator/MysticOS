export interface Driver {


    id:string;


    name:string;


    phone?:string;


    status:
    | "ACTIVE"
    | "RESTING"
    | "INACTIVE";


    createdAt:number;


}
