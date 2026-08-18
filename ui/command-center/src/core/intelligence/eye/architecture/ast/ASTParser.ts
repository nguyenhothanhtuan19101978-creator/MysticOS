/**
 * MCK-EYE-003.7.2
 *
 * TypeScript AST Parser
 */


import fs from "fs";

import ts from "typescript";



export class ASTParser {



 parse(
  file:string
 )
 {


  const source =

  fs.readFileSync(
   file,
   "utf8"
  );



  return ts.createSourceFile(

   file,

   source,

   ts.ScriptTarget.Latest,

   true

  );


 }


}