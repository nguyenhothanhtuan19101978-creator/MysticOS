import fs from "node:fs";


import {
 ArchitectureMemorySnapshot
}
from "./ArchitectureMemorySnapshotStore";



export class ArchitectureMemoryLoader {



 loadLatest():

 ArchitectureMemorySnapshot | null {


 const file =
  "evidence/architecture-memory/latest.json";


 if(
  !fs.existsSync(file)
 ){

  return null;

 }



 return JSON.parse(
   fs.readFileSync(
    file,
    "utf8"
   )
 );


 }



}