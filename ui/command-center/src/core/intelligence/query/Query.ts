export type QueryType =

 | "entity"

 | "relationship"

 | "analysis";



export interface Query {


 id:string;


 type:QueryType;


 keyword:string;


 createdAt:number;


}