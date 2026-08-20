/**
 * MCK-EYE-INTELLIGENCE-002.3
 *
 * Runtime Behavior AST Extractor
 *
 * Purpose:
 * - Extract runtime behavior signals from TypeScript AST.
 * - Observe only.
 * - No mutation.
 * - No runtime coupling.
 */

import ts from "typescript";

import {
  createRuntimeBehaviorSemanticModel,
  type RuntimeBehaviorSemanticModel,
  type RuntimeBehavior,
  type RuntimeBehaviorLocation,
} from "./RuntimeBehaviorSemanticModel";


export interface RuntimeBehaviorAstExtractionInput {

  sourceFile:string;

  sourceText:string;

  componentName?:string;

}



export type RuntimeBehaviorAstExtractionResult =
  RuntimeBehaviorSemanticModel;



export class RuntimeBehaviorAstExtractor {


  extract(
    input:RuntimeBehaviorAstExtractionInput,
  ):RuntimeBehaviorAstExtractionResult {


    const sourceFile =
      ts.createSourceFile(
        input.sourceFile,
        input.sourceText,
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TSX,
      );


    const behaviors:RuntimeBehavior[] = [];


    this.walk(
      sourceFile,
      behaviors,
      input.sourceFile,
    );


    return createRuntimeBehaviorSemanticModel(
      input.componentName ??
        this.resolveComponentName(sourceFile),

      input.sourceFile,

      behaviors,
    );

  }





  private walk(
    node:ts.Node,

    behaviors:RuntimeBehavior[],

    filePath:string,
  ):void {


    if(ts.isJsxAttribute(node)) {


      const name =
        ts.isIdentifier(node.name)
          ? node.name.text
          : undefined;



      if(
        name &&
        name.startsWith("on")
      ) {


        behaviors.push({

          kind:"EVENT_HANDLER",

          name,

          handler:
            node.initializer?.getText()
              ?? "",

          location:
            this.location(
              node,
              filePath,
            ),

        });


      }


    }




    if(ts.isCallExpression(node)) {


      const expression =
        node.expression;



      if(ts.isIdentifier(expression)) {


        const name =
          expression.text;



        if(
          name==="setState" ||
          name.startsWith("set")
        ) {


          behaviors.push({

            kind:"STATE_WRITE",

            name,

            operation:"WRITE",

            location:
              this.location(
                node,
                filePath,
              ),

          });


        }




        if(
          name==="navigate" ||
          name==="push"
        ) {


          behaviors.push({

            kind:"NAVIGATION",

            target:name,

            expression:
              node.getText(),

            location:
              this.location(
                node,
                filePath,
              ),

          });


        }





        if(name==="fetch") {


          behaviors.push({

            kind:"ASYNC_OPERATION",

            name,

            operation:"PROMISE",

            location:
              this.location(
                node,
                filePath,
              ),

          });


        }


      }


    }




    ts.forEachChild(
      node,
      child =>
        this.walk(
          child,
          behaviors,
          filePath,
        ),
    );


  }





  private resolveComponentName(
    sourceFile:ts.SourceFile,
  ):string {


    let result =
      "AnonymousComponent";



    sourceFile.forEachChild(
      node => {


        if(
          ts.isFunctionDeclaration(node) &&
          node.name
        ) {


          result =
            node.name.text;


        }


      },
    );



    return result;

  }






  private location(
    node:ts.Node,

    filePath:string,
  ):RuntimeBehaviorLocation {


    const position =
      node.getSourceFile()
        .getLineAndCharacterOfPosition(
          node.getStart(),
        );



    return {

      filePath,

      line:
        position.line + 1,

      column:
        position.character + 1,

    };


  }


}