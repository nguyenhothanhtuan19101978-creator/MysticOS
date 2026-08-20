/**
 * MCK-EYE-003.7.1
 *
 * File Mutation Boundary Engine
 *
 * Controlled File Write Layer
 */


import fs from "fs";


import type { FileMutationResult } from "./FileMutationContract";
import type { FileMutationRequest } from "./FileMutationContract";


import {
 MutationPolicy
}
from "./MutationPolicy";



export class FileMutationBoundaryEngine {



 private policy =
 new MutationPolicy();




 mutate(
  request:FileMutationRequest
 )
 :
 FileMutationResult
 {



 const allowed =

 this.policy.validate(
  request.targetFile
 );



 if(!allowed){


  return {


   success:false,


   targetFile:
   request.targetFile,


   previousSize:0,


   newSize:0,


   message:
   "Mutation blocked by policy",


   timestamp:
   new Date().toISOString()


  };


 }



 const previousContent =

 fs.existsSync(
  request.targetFile
 )

 ?
 fs.readFileSync(
  request.targetFile,
  "utf8"
 )
 :
 "";



 fs.writeFileSync(

  request.targetFile,

  request.newContent,

  "utf8"

 );



 return {


  success:true,


  targetFile:
  request.targetFile,


  previousSize:
  previousContent.length,


  newSize:
  request.newContent.length,


  message:
  "Artifact mutation completed safely",


  timestamp:
  new Date().toISOString()


 };



 }



}