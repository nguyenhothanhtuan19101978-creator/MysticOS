export type FaceObjectType =
  | "LIVING_WORLD"
  | "CONSTITUTION_WORLD"
  | "MACHINE_WORLD";


export interface FaceObjectContract {

  id:string;


  type:FaceObjectType;


  label:string;


  status:string;


  confidence?:number;

}