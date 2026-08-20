import ts from "typescript";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

const configPath = ts.findConfigFile(
  root,
  ts.sys.fileExists,
  "tsconfig.json"
);

if (!configPath) {
  throw new Error("tsconfig.json not found");
}

const configFile = ts.readConfigFile(configPath, ts.sys.readFile);

if (configFile.error) {
  throw new Error(
    ts.flattenDiagnosticMessageText(
      configFile.error.messageText,
      "\n"
    )
  );
}

const parsed = ts.parseJsonConfigFileContent(
  configFile.config,
  ts.sys,
  path.dirname(configPath)
);

const program = ts.createProgram({
  rootNames: parsed.fileNames,
  options: parsed.options,
});

const diagnostics = ts.getPreEmitDiagnostics(program);

const typeOnlySymbolsByFile = new Map();

for (const diagnostic of diagnostics) {
  if (diagnostic.code !== 1484) continue;

  if (
    diagnostic.start === undefined ||
    !diagnostic.file
  ) {
    continue;
  }

  const file = diagnostic.file;
  const source = file.text;

  let pos = diagnostic.start;

  while (pos > 0 && /\s/.test(source[pos - 1])) pos--;

  let start = pos;

  while (
    start > 0 &&
    /[A-Za-z0-9_$]/.test(source[start - 1])
  ) {
    start--;
  }

  let end = pos;

  while (
    end < source.length &&
    /[A-Za-z0-9_$]/.test(source[end])
  ) {
    end++;
  }

  const symbol = source.slice(start, end);

  if (!symbol) continue;

  const fileName = path.resolve(file.fileName);

  if (!typeOnlySymbolsByFile.has(fileName)) {
    typeOnlySymbolsByFile.set(fileName, new Set());
  }

  typeOnlySymbolsByFile
    .get(fileName)
    .add(symbol);
}

let changedFiles = 0;
let changedImports = 0;

for (const [fileName, symbols] of typeOnlySymbolsByFile) {
  if (!fs.existsSync(fileName)) continue;

  const sourceText = fs.readFileSync(fileName, "utf8");

  const sourceFile = ts.createSourceFile(
    fileName,
    sourceText,
    ts.ScriptTarget.Latest,
    true,
    fileName.endsWith(".tsx")
      ? ts.ScriptKind.TSX
      : ts.ScriptKind.TS
  );

  const replacements = [];

  for (const statement of sourceFile.statements) {
    if (!ts.isImportDeclaration(statement)) continue;

    if (!statement.importClause) continue;

    if (
      statement.importClause.isTypeOnly
    ) {
      continue;
    }

    const clause = statement.importClause;

    const namedBindings = clause.namedBindings;

    if (!namedBindings) {
      continue;
    }

    if (!ts.isNamedImports(namedBindings)) {
      continue;
    }

    const elements = namedBindings.elements;

    const typeElements = [];
    const valueElements = [];

    for (const element of elements) {
      const importedName =
        element.propertyName?.text ??
        element.name.text;

      if (symbols.has(importedName)) {
        typeElements.push(element);
      } else {
        valueElements.push(element);
      }
    }

    if (
      typeElements.length === 0
    ) {
      continue;
    }

    const moduleText =
      statement.moduleSpecifier.getText(
        sourceFile
      );

    const importText = [];

    if (valueElements.length > 0) {
      const defaultImport =
        clause.name
          ? clause.name.getText(sourceFile)
          : "";

      const values =
        valueElements
          .map((element) =>
            element.getText(sourceFile)
          )
          .join(", ");

      let declaration;

      if (defaultImport) {
        declaration =
          `import ${defaultImport}, { ${values} } from ${moduleText};`;
      } else {
        declaration =
          `import { ${values} } from ${moduleText};`;
      }

      importText.push(declaration);
    }

    const types =
      typeElements
        .map((element) =>
          element.getText(sourceFile)
        )
        .join(", ");

    importText.push(
      `import type { ${types} } from ${moduleText};`
    );

    replacements.push({
      start: statement.getStart(sourceFile),
      end: statement.getEnd(),
      text: importText.join("\n"),
    });
  }

  if (replacements.length === 0) continue;

  let output = sourceText;

  replacements
    .sort((a, b) => b.start - a.start)
    .forEach((replacement) => {
      output =
        output.slice(0, replacement.start) +
        replacement.text +
        output.slice(replacement.end);

      changedImports++;
    });

  fs.writeFileSync(
    fileName,
    output,
    "utf8"
  );

  changedFiles++;
  console.log(
    `[FAMILY-A] normalized ${path.relative(root, fileName)}`
  );
}

console.log("");
console.log("==============================================");
console.log(" FAMILY A TYPE-IMPORT NORMALIZATION");
console.log("==============================================");
console.log(`Files changed : ${changedFiles}`);
console.log(`Imports changed: ${changedImports}`);
console.log("==============================================");
