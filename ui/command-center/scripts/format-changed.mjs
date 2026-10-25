import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const workspaceRoot = path.resolve(scriptDirectory, "..");
const mode = process.argv[2];
const writeStaged = mode === "--write-staged";
const checkChanged = mode === "--check-changed";

if (!writeStaged && !checkChanged) {
  console.error(
    "Usage: node scripts/format-changed.mjs --write-staged | --check-changed",
  );
  process.exit(2);
}

const repositoryRoot = execFileSync("git", ["rev-parse", "--show-toplevel"], {
  cwd: workspaceRoot,
  encoding: "utf8",
}).trim();

function git(args) {
  return execFileSync("git", args, {
    cwd: repositoryRoot,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  });
}

function readPaths(args) {
  return git(args)
    .split("\0")
    .filter(Boolean)
    .map((file) => file.replaceAll("\\", "/"));
}

const workspacePrefix = "ui/command-center/";
const stagedPaths = readPaths([
  "diff",
  "--cached",
  "--name-only",
  "--diff-filter=ACMR",
  "-z",
  "--",
  workspacePrefix,
]);

let candidatePaths = stagedPaths;

if (writeStaged) {
  const unstagedPaths = new Set(
    readPaths([
      "diff",
      "--name-only",
      "--diff-filter=ACMR",
      "-z",
      "--",
      workspacePrefix,
    ]),
  );
  const partiallyStaged = stagedPaths.filter((file) => unstagedPaths.has(file));

  if (partiallyStaged.length > 0) {
    console.error(
      "Formatter stopped: these staged files also have unstaged edits. " +
        "Stage or separate those edits before committing:",
    );
    for (const file of partiallyStaged) {
      console.error(`  - ${file}`);
    }
    process.exit(1);
  }
} else {
  candidatePaths = [
    ...stagedPaths,
    ...readPaths([
      "diff",
      "--name-only",
      "--diff-filter=ACMR",
      "-z",
      "--",
      workspacePrefix,
    ]),
    ...readPaths([
      "ls-files",
      "--others",
      "--exclude-standard",
      "-z",
      "--",
      workspacePrefix,
    ]),
  ];
}

const supportedExtensions = new Set([
  ".cjs",
  ".css",
  ".graphql",
  ".html",
  ".js",
  ".json",
  ".jsx",
  ".md",
  ".mjs",
  ".scss",
  ".ts",
  ".tsx",
  ".yaml",
  ".yml",
]);

const files = [...new Set(candidatePaths)]
  .filter((file) => file.startsWith(workspacePrefix))
  .map((file) => file.slice(workspacePrefix.length))
  .filter((file) => supportedExtensions.has(path.extname(file).toLowerCase()))
  .filter(
    (file) =>
      !["package-lock.json", "pnpm-lock.yaml"].includes(path.basename(file)),
  )
  .filter((file) => existsSync(path.resolve(workspaceRoot, file)))
  .filter(
    (file) => !checkChanged || file !== "docs/architecture/TECHNICAL-MAP.md",
  )
  .sort();

if (files.length === 0) {
  console.log("Prettier: no changed supported files in ui/command-center.");
  process.exit(0);
}

const prettierCli = path.join(
  workspaceRoot,
  "node_modules",
  "prettier",
  "bin",
  "prettier.cjs",
);

if (!existsSync(prettierCli)) {
  console.error(
    "Prettier is not installed. Run npm install in ui/command-center.",
  );
  process.exit(1);
}

const action = writeStaged ? "--write" : "--check";
const batchSize = 50;

for (let start = 0; start < files.length; start += batchSize) {
  const batch = files.slice(start, start + batchSize);
  console.log(
    `Prettier ${action}: files ${start + 1}-${start + batch.length} of ${files.length}`,
  );

  const result = spawnSync(process.execPath, [prettierCli, action, ...batch], {
    cwd: workspaceRoot,
    stdio: "inherit",
  });

  if (result.error) {
    console.error(result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

if (writeStaged) {
  for (let start = 0; start < files.length; start += batchSize) {
    const batch = files.slice(start, start + batchSize);
    execFileSync(
      "git",
      [
        "add",
        "--",
        ...batch.map((file) => path.posix.join(workspacePrefix, file)),
      ],
      { cwd: repositoryRoot, stdio: "inherit" },
    );
  }

  console.log(
    `Prettier formatted and re-staged ${files.length} changed file(s).`,
  );
}
