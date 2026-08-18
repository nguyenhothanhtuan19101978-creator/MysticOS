/**
 * MCK-EYE-003.7.2
 *
 * AST Aware Code Mutation Engine
 */


import ts from "typescript";


import {
 ASTMutationRequest
}
from "./ASTMutationRequest";


import {
 ASTMutationPlan
}
from "./ASTMutationPlan";


import {
 ASTParser
}
from "./ASTParser";



export class ASTMutationEngine {



 private parser =
 new ASTParser();





 createPlan(
  request:ASTMutationRequest
 )
 :
 ASTMutationPlan
 {



  this.parser.parse(
   request.file
  );



  return {


   file:

   request.file,



   operation:

   request.operation,



   description:

   `AST mutation planned: ${request.operation} ${request.name}`,



   generated:

   true,



   createdAt:

   new Date().toISOString()


  };


 }





 mutate(
  request:ASTMutationRequest
 )
 :
 string
 {


 const source =

 this.parser.parse(
  request.file
 );



 const printer =
 ts.createPrinter();



 const statement =



 ts.factory.createClassDeclaration(

  undefined,


  [
   ts.factory.createModifier(
    ts.SyntaxKind.ExportKeyword
   )
  ],


  request.name,


  undefined,


  [],


  []

 );



 const result =

 ts.factory.updateSourceFile(

  source,

  [
   statement
  ]

 );



 return printer.printFile(
  result
 );


 }


}