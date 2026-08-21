import {
 RegistryArchitectureNode
} from "./adapters/MysticEyesRegistryAdapter";


export class ArchitectureRegistryGenerator {

 generate(
   nodes:RegistryArchitectureNode[]
 ){

   return {
     generatedAt:
       new Date().toISOString(),

     source:
       "MysticEyes",

     manualEntries:
       0,

     nodes
   };

 }

}