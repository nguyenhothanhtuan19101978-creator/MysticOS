export type EntityType =

 | "company"

 | "department"

 | "person"

 | "project"

 | "customer"

 | "resource";



export interface Entity {


 id:string;


 type:EntityType;


 name:string;


 metadata?:Record<string,unknown>;


}