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
} from "../../src/core/intelligence/eye/runtime/RuntimeBehaviorSemanticModel";


export interface RuntimeBehaviorAstExtractionInput {
  sourceFile: string;
  sourceText: string;
  componentName?: string;
}


export type RuntimeBehaviorAstExtractionResult =
  RuntimeBehaviorSemanticModel;


export class RuntimeBehaviorAstExtractor {

  extract(
    input: RuntimeBehaviorAstExtractionInput,
  ): RuntimeBehaviorAstExtractionResult {

    const sourceFile =
      ts.createSourceFile(
        input.sourceFile,
        input.sourceText,
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TSX,
      );

    const behaviors: RuntimeBehavior[] = [];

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
    node: ts.Node,
    behaviors: RuntimeBehavior[],
    filePath: string,
  ): void {

    /*
     * RB-10 — Dependency
     */
    if (ts.isImportDeclaration(node)) {

      const moduleSpecifier =
        node.moduleSpecifier;

      if (ts.isStringLiteral(moduleSpecifier)) {

        behaviors.push({
          kind: "DEPENDENCY",
          name: moduleSpecifier.text,
          source: node.getText(),
          location: this.location(
            node,
            filePath,
          ),
        });

      }

    }


    /*
     * RB-01 — Event Handler
     */
    if (ts.isJsxAttribute(node)) {

      const name =
        ts.isIdentifier(node.name)
          ? node.name.text
          : undefined;

      if (
        name &&
        name.startsWith("on")
      ) {

        behaviors.push({
          kind: "EVENT_HANDLER",
          name,
          handler:
            node.initializer?.getText() ?? "",
          location:
            this.location(
              node,
              filePath,
            ),
        });

      }

    }


    /*
     * RB-02 / RB-03 — State
     */
    if (ts.isVariableDeclaration(node)) {

      if (
        node.initializer &&
        ts.isCallExpression(node.initializer) &&
        ts.isIdentifier(node.initializer.expression) &&
        node.initializer.expression.text === "useState" &&
        ts.isArrayBindingPattern(node.name)
      ) {

        const elements =
          node.name.elements;

        const stateElement =
          elements[0];

        const setterElement =
          elements[1];

        if (
          stateElement &&
          ts.isBindingElement(stateElement) &&
          ts.isIdentifier(stateElement.name)
        ) {

          behaviors.push({
            kind: "STATE_READ",
            name: stateElement.name.text,
            operation: "READ",
            location:
              this.location(
                stateElement,
                filePath,
              ),
          });

        }

        if (
          setterElement &&
          ts.isBindingElement(setterElement) &&
          ts.isIdentifier(setterElement.name)
        ) {

          behaviors.push({
            kind: "STATE_WRITE",
            name: setterElement.name.text,
            operation: "WRITE",
            location:
              this.location(
                setterElement,
                filePath,
              ),
          });

        }

      }

    }


    /*
     * RB-04 — Effect
     */
    if (ts.isCallExpression(node)) {

      const expression =
        node.expression;

      if (
        ts.isIdentifier(expression) &&
        (
          expression.text === "useEffect" ||
          expression.text === "useLayoutEffect"
        )
      ) {

        const dependencies: string[] = [];

        const dependencyArgument =
          node.arguments[1];

        if (
          dependencyArgument &&
          ts.isArrayLiteralExpression(
            dependencyArgument,
          )
        ) {

          for (
            const element
            of dependencyArgument.elements
          ) {

            if (ts.isIdentifier(element)) {
              dependencies.push(
                element.text,
              );
            }

          }

        }

        behaviors.push({
          kind: "EFFECT",
          dependencies,
          location:
            this.location(
              node,
              filePath,
            ),
        });

      }


      /*
       * RB-03 — State write calls
       */
      if (ts.isIdentifier(expression)) {

        const name =
          expression.text;

        if (
          name === "setState" ||
          name.startsWith("set")
        ) {

          behaviors.push({
            kind: "STATE_WRITE",
            name,
            operation: "WRITE",
            location:
              this.location(
                node,
                filePath,
              ),
          });

        }


        /*
         * RB-08 — Command
         */
        if (
          name === "dispatch" ||
          name === "executeAction" ||
          name === "invokeCommand"
        ) {

          behaviors.push({
            kind: "COMMAND",
            name,
            expression:
              node.getText(),
            location:
              this.location(
                node,
                filePath,
              ),
          });

        }


        /*
         * RB-09 — Navigation
         */
        if (
          name === "navigate" ||
          name === "push"
        ) {

          const target =
            node.arguments[0]?.getText()
              ?? "";

          behaviors.push({
            kind: "NAVIGATION",
            target,
            expression:
              node.getText(),
            source: name,
            location:
              this.location(
                node,
                filePath,
              ),
          });

        }


        /*
         * RB-07 — fetch Promise
         */
        if (name === "fetch") {

          behaviors.push({
            kind: "ASYNC_OPERATION",
            name,
            operation: "PROMISE",
            location:
              this.location(
                node,
                filePath,
              ),
          });

        }

      }

    }


    /*
     * RB-07 — Promise construction
     */
    if (
      ts.isNewExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === "Promise"
    ) {

      behaviors.push({
        kind: "ASYNC_OPERATION",
        name: "Promise",
        operation: "PROMISE",
        location:
          this.location(
            node,
            filePath,
          ),
      });

    }


    /*
     * RB-06 — Await
     */
    if (ts.isAwaitExpression(node)) {

      behaviors.push({
        kind: "ASYNC_OPERATION",
        name: "await",
        operation: "AWAIT",
        location:
          this.location(
            node,
            filePath,
          ),
      });

    }


    /*
     * RB-05 — async function
     */
    if (ts.isFunctionDeclaration(node)) {

      if (
        node.name &&
        this.isAsync(node)
      ) {

        behaviors.push({
          kind: "ASYNC_OPERATION",
          name: node.name.text,
          operation: "ASYNC_FUNCTION",
          location:
            this.location(
              node,
              filePath,
            ),
        });

      }

    }


    /*
     * RB-05 — async arrow function
     */
    if (ts.isVariableDeclaration(node)) {

      if (
        ts.isIdentifier(node.name) &&
        node.initializer &&
        ts.isArrowFunction(node.initializer) &&
        this.isAsync(node.initializer)
      ) {

        behaviors.push({
          kind: "ASYNC_OPERATION",
          name: node.name.text,
          operation: "ASYNC_FUNCTION",
          location:
            this.location(
              node,
              filePath,
            ),
        });

      }

    }


    /*
     * Traverse children.
     */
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


  private isAsync(
    node: ts.FunctionLikeDeclaration,
  ): boolean {

    return node.modifiers?.some(
      modifier =>
        modifier.kind === ts.SyntaxKind.AsyncKeyword,
    ) ?? false;

  }


  private resolveComponentName(
    sourceFile: ts.SourceFile,
  ): string {

    let result =
      "UnknownComponent";

    sourceFile.forEachChild(
      node => {

        if (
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
    node: ts.Node,
    filePath: string,
  ): RuntimeBehaviorLocation {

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