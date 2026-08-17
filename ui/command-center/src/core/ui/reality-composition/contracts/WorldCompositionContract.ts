export interface WorldCompositionContract {

 id:string;

 world:
  | "LIVING_WORLD"
  | "CONSTITUTION_WORLD"
  | "MACHINE_WORLD";


 layers:string[];

 active:boolean;

}
