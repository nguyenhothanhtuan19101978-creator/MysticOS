export type RelationType =

 | "owns"

 | "manages"

 | "works_on"

 | "depends_on"

 | "connected_to";



export interface Relationship {


 id:string;


 from:string;


 to:string;


 type:RelationType;


 weight:number;


}