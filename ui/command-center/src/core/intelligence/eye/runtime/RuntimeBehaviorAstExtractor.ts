/**
 * MCK-EYE-INTELLIGENCE-002.2.4
 *
 * AST Runtime Behavior Extractor
 *
 * Responsibilities:
 * - Inspect TypeScript / TSX AST.
 * - Extract observable runtime behavior semantics.
 * - Detect event handlers.
 * - Detect React state reads/writes.
 * - Detect effects.
 * - Detect async operations.
 * - Detect command-like calls.
 * - Detect navigation-like calls.
 * - Detect dependencies.
 *
 * Safety:
 * - AST inspection only.
 * - Never executes source expressions.
 * - Never mutates application runtime.
 * - No dependency on Temple / Spatial / Reality layers.
 */

import ts from "typescript";

import type {
  RuntimeBehavior,
  RuntimeBehaviorLocation,
} from "./RuntimeBehaviorSemanticModel";

export interface RuntimeBehaviorAstExtractionInput {
  sourceFile: ts.SourceFile;
  componentName?: string;
}

export interface RuntimeBehaviorAstExtractionResult {
  componentName: string;
  sourceFile: string;
  behaviors: RuntimeBehavior[];
}

export class RuntimeBehaviorAstExtractor {
  extract(
    input: RuntimeBehaviorAstExtractionInput,
  ): RuntimeBehaviorAstExtractionResult {
    const behaviors: RuntimeBehavior[] = [];

    const visit = (node: ts.Node): void => {
      this.inspectNode(node, input.sourceFile, behaviors);

      ts.forEachChild(node, visit);
    };

    visit(input.sourceFile);

    return {
      componentName:
        input.componentName ??
        this.detectComponentName(input.sourceFile) ??
        "UnknownComponent",
      sourceFile: input.sourceFile.fileName,
      behaviors: this.deduplicateBehaviors(behaviors),
    };
  }

  private inspectNode(
    node: ts.Node,
    sourceFile: ts.SourceFile,
    behaviors: RuntimeBehavior[],
  ): void {
    this.extractEventHandler(node, sourceFile, behaviors);
    this.extractStateBehavior(node, sourceFile, behaviors);
    this.extractEffect(node, sourceFile, behaviors);
    this.extractAsyncBehavior(node, sourceFile, behaviors);
    this.extractCommandBehavior(node, sourceFile, behaviors);
    this.extractNavigationBehavior(node, sourceFile, behaviors);
    this.extractDependencyBehavior(node, sourceFile, behaviors);
  }

  private extractEventHandler(
    node: ts.Node,
    sourceFile: ts.SourceFile,
    behaviors: RuntimeBehavior[],
  ): void {
    if (
      !ts.isJsxAttribute(node) ||
      !ts.isIdentifier(node.name)
    ) {
      return;
    }

    const attributeName = node.name.text;

    if (!/^on[A-Z]/.test(attributeName)) {
      return;
    }

    const initializer = node.initializer;

    if (!initializer) {
      return;
    }

    behaviors.push({
      kind: "EVENT_HANDLER",
      name: attributeName,
      handler: initializer.getText(sourceFile),
      location: this.getLocation(node, sourceFile),
    });
  }

  private extractStateBehavior(
    node: ts.Node,
    sourceFile: ts.SourceFile,
    behaviors: RuntimeBehavior[],
  ): void {
    if (!ts.isCallExpression(node)) {
      return;
    }

    if (!ts.isIdentifier(node.expression)) {
      return;
    }

    const hookName = node.expression.text;

    if (hookName !== "useState") {
      return;
    }

    const declaration = node.parent;

    if (
      !ts.isVariableDeclaration(declaration) ||
      !ts.isArrayBindingPattern(declaration.name) ||
      declaration.name.elements.length < 1
    ) {
      return;
    }

    const stateElement = declaration.name.elements[0];

    if (stateElement && ts.isBindingElement(stateElement)) {
      const stateName = stateElement.name.getText(sourceFile);

      behaviors.push({
        kind: "STATE_READ",
        name: stateName,
        operation: "READ",
        location: this.getLocation(node, sourceFile),
      });
    }

    const setterElement = declaration.name.elements[1];

    if (setterElement && ts.isBindingElement(setterElement)) {
      const setterName = setterElement.name.getText(sourceFile);

      behaviors.push({
        kind: "STATE_WRITE",
        name: setterName,
        operation: "WRITE",
        location: this.getLocation(node, sourceFile),
      });
    }
  }

  private extractEffect(
    node: ts.Node,
    sourceFile: ts.SourceFile,
    behaviors: RuntimeBehavior[],
  ): void {
    if (!ts.isCallExpression(node)) {
      return;
    }

    if (!ts.isIdentifier(node.expression)) {
      return;
    }

    if (
      node.expression.text !== "useEffect" &&
      node.expression.text !== "useLayoutEffect"
    ) {
      return;
    }

    const dependencyArgument = node.arguments[1];

    const dependencies: string[] = [];

    if (
      dependencyArgument &&
      ts.isArrayLiteralExpression(dependencyArgument)
    ) {
      for (const element of dependencyArgument.elements) {
        dependencies.push(element.getText(sourceFile));
      }
    }

    behaviors.push({
      kind: "EFFECT",
      dependencies,
      location: this.getLocation(node, sourceFile),
    });
  }

  private extractAsyncBehavior(
    node: ts.Node,
    sourceFile: ts.SourceFile,
    behaviors: RuntimeBehavior[],
  ): void {
    if (ts.isFunctionLike(node) && node.modifiers) {
      const isAsync = node.modifiers.some(
        (modifier) =>
          modifier.kind === ts.SyntaxKind.AsyncKeyword,
      );

      if (isAsync) {
        const name =
          this.getFunctionName(node) ?? "anonymousFunction";

        behaviors.push({
          kind: "ASYNC_OPERATION",
          name,
          operation: "ASYNC_FUNCTION",
          location: this.getLocation(node, sourceFile),
        });
      }
    }

    if (ts.isAwaitExpression(node)) {
      behaviors.push({
        kind: "ASYNC_OPERATION",
        name: "await",
        operation: "AWAIT",
        location: this.getLocation(node, sourceFile),
      });
    }

    if (
      ts.isNewExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === "Promise"
    ) {
      behaviors.push({
        kind: "ASYNC_OPERATION",
        name: "Promise",
        operation: "PROMISE",
        location: this.getLocation(node, sourceFile),
      });
    }
  }

  private extractCommandBehavior(
    node: ts.Node,
    sourceFile: ts.SourceFile,
    behaviors: RuntimeBehavior[],
  ): void {
    if (!ts.isCallExpression(node)) {
      return;
    }

    const expression = node.expression;

    if (!ts.isIdentifier(expression)) {
      return;
    }

    const name = expression.text;

    const commandPatterns = [
      /^execute/i,
      /^dispatch/i,
      /^command/i,
      /^runCommand/i,
      /^invoke/i,
      /^trigger/i,
      /^submit/i,
      /^perform/i,
    ];

    if (!commandPatterns.some((pattern) => pattern.test(name))) {
      return;
    }

    behaviors.push({
      kind: "COMMAND",
      name,
      expression: node.getText(sourceFile),
      location: this.getLocation(node, sourceFile),
    });
  }

  private extractNavigationBehavior(
    node: ts.Node,
    sourceFile: ts.SourceFile,
    behaviors: RuntimeBehavior[],
  ): void {
    if (!ts.isCallExpression(node)) {
      return;
    }

    const expression = node.expression;

    const expressionName = this.getCallExpressionName(expression);

    if (!expressionName) {
      return;
    }

    const navigationPatterns = [
      /^navigate$/i,
      /^navigateTo$/i,
      /^goTo$/i,
      /^push$/i,
      /^replace$/i,
      /^redirect$/i,
      /^router\./i,
      /^history\./i,
    ];

    if (
      !navigationPatterns.some((pattern) =>
        pattern.test(expressionName),
      )
    ) {
      return;
    }

    const target =
      node.arguments.length > 0
        ? node.arguments[0].getText(sourceFile)
        : "unknown";

    behaviors.push({
      kind: "NAVIGATION",
      target,
      expression: node.getText(sourceFile),
      location: this.getLocation(node, sourceFile),
    });
  }

  private extractDependencyBehavior(
    node: ts.Node,
    sourceFile: ts.SourceFile,
    behaviors: RuntimeBehavior[],
  ): void {
    if (!ts.isImportDeclaration(node)) {
      return;
    }

    const moduleSpecifier = node.moduleSpecifier;

    if (!ts.isStringLiteral(moduleSpecifier)) {
      return;
    }

    behaviors.push({
      kind: "DEPENDENCY",
      name: moduleSpecifier.text,
      source: node.getText(sourceFile),
      location: this.getLocation(node, sourceFile),
    });
  }

  private getCallExpressionName(
    expression: ts.Expression,
  ): string | undefined {
    if (ts.isIdentifier(expression)) {
      return expression.text;
    }

    if (ts.isPropertyAccessExpression(expression)) {
      return expression.getText();
    }

    return undefined;
  }

  private getFunctionName(
    node: ts.FunctionLikeDeclaration,
  ): string | undefined {
    if (
      ts.isFunctionDeclaration(node) ||
      ts.isMethodDeclaration(node)
    ) {
      return node.name?.getText();
    }

    if (
      ts.isArrowFunction(node) ||
      ts.isFunctionExpression(node)
    ) {
      const parent = node.parent;

      if (
        ts.isVariableDeclaration(parent) &&
        parent.name
      ) {
        return parent.name.getText();
      }
    }

    return undefined;
  }

  private detectComponentName(
    sourceFile: ts.SourceFile,
  ): string | undefined {
    let componentName: string | undefined;

    const visit = (node: ts.Node): void => {
      if (componentName) {
        return;
      }

      if (
        ts.isFunctionDeclaration(node) &&
        node.name &&
        /^[A-Z]/.test(node.name.text)
      ) {
        componentName = node.name.text;
        return;
      }

      if (
        ts.isVariableDeclaration(node) &&
        ts.isIdentifier(node.name) &&
        /^[A-Z]/.test(node.name.text) &&
        node.initializer &&
        (
          ts.isArrowFunction(node.initializer) ||
          ts.isFunctionExpression(node.initializer)
        )
      ) {
        componentName = node.name.text;
        return;
      }

      ts.forEachChild(node, visit);
    };

    visit(sourceFile);

    return componentName;
  }

  private getLocation(
    node: ts.Node,
    sourceFile: ts.SourceFile,
  ): RuntimeBehaviorLocation {
    const position = sourceFile.getLineAndCharacterOfPosition(
      node.getStart(sourceFile),
    );

    return {
      filePath: sourceFile.fileName,
      line: position.line + 1,
      column: position.character + 1,
    };
  }

  private deduplicateBehaviors(
    behaviors: RuntimeBehavior[],
  ): RuntimeBehavior[] {
    const seen = new Set<string>();
    const result: RuntimeBehavior[] = [];

    for (const behavior of behaviors) {
      const key = JSON.stringify(behavior);

      if (seen.has(key)) {
        continue;
      }

      seen.add(key);
      result.push(behavior);
    }

    return result;
  }
}