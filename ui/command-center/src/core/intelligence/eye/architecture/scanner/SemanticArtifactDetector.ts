/**
 * MCK-EYE-INTELLIGENCE-003.4.1.1
 *
 * Semantic Artifact Reality Detector
 *
 * Detect:
 * - comment only file
 * - empty class
 * - empty function
 */


import fs from "fs";

import ts from "typescript";


import type { ArtifactIntegrityIssue } from "./ArtifactIntegrityIssue";



export class SemanticArtifactDetector {



 detect(
  file:string
 )
 :
 ArtifactIntegrityIssue[]
 {


  const issues:
  ArtifactIntegrityIssue[] = [];



  if(
   !fs.existsSync(file)
  ){

   return issues;

  }



  const source =
  fs.readFileSync(
   file,
   "utf8"
  );



  const withoutComments =
  source
  .replace(
   /\/\*[\s\S]*?\*\/|\/\/.*$/gm,
   ""
  )
  .trim();



  if(
   withoutComments.length === 0
  ){


   issues.push({

    file,


    type:
    "MISSING_IMPLEMENTATION",


    severity:
    "HIGH",


    message:
    "Artifact contains only comments or empty content",


    recommendation:
    "Generate implementation",


    detectedAt:
    new Date().toISOString()


   });


   return issues;

  }




  const tree =
  ts.createSourceFile(

   file,

   source,

   ts.ScriptTarget.Latest,

   true,

   ts.ScriptKind.TSX

  );



  tree.forEachChild(
   node=>{


    if(
     ts.isClassDeclaration(node)
     &&
     node.members.length===0
    ){


     issues.push({

      file,


      type:
      "MISSING_IMPLEMENTATION",


      severity:
      "MEDIUM",


      message:
      `Empty class detected: ${node.name?.text ?? "unknown"}`,


      recommendation:
      "Implement class behavior",


      detectedAt:
      new Date().toISOString()


     });


    }



    if(
     ts.isFunctionDeclaration(node)
     &&
     (
      !node.body ||
      node.body.statements.length===0
     )
    ){


     issues.push({

      file,


      type:
      "MISSING_IMPLEMENTATION",


      severity:
      "MEDIUM",


      message:
      `Empty function detected: ${node.name?.text ?? "unknown"}`,


      recommendation:
      "Implement function body",


      detectedAt:
      new Date().toISOString()


     });


    }


   }
  );



  return issues;


 }


}