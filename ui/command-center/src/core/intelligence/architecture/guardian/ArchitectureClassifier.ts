import {
 ArchitectureDomainDetector
} from "./ArchitectureDomainDetector";


export interface ClassifiedArchitectureNode {

 filePath:string;

 domain:string;

 type:string;

}



export class ArchitectureClassifier {


 private detector =
   new ArchitectureDomainDetector();



 classify(
   files:string[]
 ):ClassifiedArchitectureNode[] {


   return files.map(
     file => ({

       filePath:file,

       domain:
         this.detector.detect(
           file
         ),

       type:
         file.endsWith(".tsx")
           ? "component"
           : "module"

     })
   );


 }


}