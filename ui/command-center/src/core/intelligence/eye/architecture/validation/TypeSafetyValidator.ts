/**
 * MCK-EYE-003.7.3
 *
 * Type Safety Validator
 */


import ts from "typescript";



export class TypeSafetyValidator {



 validate(
  source:string
 )
 {


 const file =

 ts.createSourceFile(

  "mutation.ts",

  source,

  ts.ScriptTarget.Latest,

  true

 );



 const errors:string[]=[];



 file.forEachChild(
  node=>{


   if(
    ts.isClassDeclaration(node)
    &&
    !node.name
   ){

    errors.push(
     "Anonymous class declaration detected"
    );

   }


  }
 );



 return {


  passed:

  errors.length===0,


  errors


 };


 }



}