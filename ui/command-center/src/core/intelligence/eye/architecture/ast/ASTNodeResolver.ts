import ts from "typescript";



export class ASTNodeResolver {



 findImports(
  sourceFile:ts.SourceFile
 )
 {


 const imports =
 [];


 sourceFile.forEachChild(
  node=>{


   if(
    ts.isImportDeclaration(node)
   ){

    imports.push(
     node
    );

   }


  }
 );


 return imports;


 }



 findInterfaces(
  sourceFile:ts.SourceFile
 )
 {


 const result=[];


 sourceFile.forEachChild(
  node=>{


   if(
    ts.isInterfaceDeclaration(node)
   ){

    result.push(node);

   }


  }
 );


 return result;


 }



}