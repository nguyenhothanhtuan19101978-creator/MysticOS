import fs from "node:fs";
import path from "node:path";


export interface ArchitectureMemorySnapshot {

  id:string;

  generatedAt:string;

  source:string;

  total:number;


  domains:
    Record<string,number>;


  files:string[];

}



export class ArchitectureMemorySnapshotStore {


 private directory =
   "evidence/architecture-memory";



 save(
   snapshot:ArchitectureMemorySnapshot
 ){

   if(
    !fs.existsSync(
      this.directory
    )
   ){

    fs.mkdirSync(
      this.directory,
      {
        recursive:true
      }
    );

   }



   const latest =
     path.join(
       this.directory,
       "latest.json"
     );



   fs.writeFileSync(
     latest,
     JSON.stringify(
       snapshot,
       null,
       2
     ),
     "utf8"
   );



   const files =
     fs.readdirSync(
       this.directory
     )
     .filter(
       file =>
       file.startsWith(
        "snapshot-"
       )
     );



   const id =
     `snapshot-${String(
        files.length + 1
      )
      .padStart(3,"0")}.json`;



   fs.writeFileSync(
     path.join(
       this.directory,
       id
     ),
     JSON.stringify(
       snapshot,
       null,
       2
     ),
     "utf8"
   );


   return id;

 }


}