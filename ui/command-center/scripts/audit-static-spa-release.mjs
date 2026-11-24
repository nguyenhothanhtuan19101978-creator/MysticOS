import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDirectory, "..");

function readUtf8(path) {
  try { return readFileSync(path, "utf8"); } catch { return ""; }
}

export function assessStaticSpaRelease({ packageJson, viteConfig, indexHtml, gitignore }) {
  const buildCommand = packageJson?.scripts?.build ?? "";
  const buildPipeline =
    /typescript\/bin\/tsc.*\-b/.test(buildCommand) &&
    /vite\/bin\/vite\.js build/.test(buildCommand);
  const customOutDir = /\bbuild\s*:\s*\{[\s\S]*?\boutDir\s*:/.test(viteConfig);
  const defaultDistOutput = !customOutDir;
  const htmlEntry =
    /<div\s+id=["']root["']\s*>\s*<\/div>/i.test(indexHtml) &&
    /<script[^>]+type=["']module["'][^>]+src=["']\/src\/main\.tsx["']/i.test(indexHtml);
  const distIgnored = /^dist\/?$/m.test(gitignore);
  const publicReleaseAssetPolicy =
    /\bcopyPublicDir\s*:\s*false/.test(viteConfig) &&
    /PUBLIC_RELEASE_ASSETS\s*=\s*\[\s*["']favicon\.svg["']\s*,\s*["']icons\.svg["']\s*\]/.test(viteConfig) &&
    /mysticosStaticPublicAssetsPlugin/.test(viteConfig) &&
    /fileName,\s*source:\s*readFileSync/.test(viteConfig);
  const publicDirectoryAvailableForDev = !/\bpublicDir\s*:\s*false/.test(viteConfig);
  const noCaddyDeploymentScript = !Object.entries(packageJson?.scripts ?? {}).some(([name, value]) =>
    /(?:deploy|release|publish|install).*caddy|caddy.*(?:deploy|release|publish|install)/i.test(name + " " + value)
  );
  const gates = [
    { name: "typescriptAndViteBuild", status: buildPipeline ? "PASS" : "BLOCKED",
      detail: buildPipeline ? "The package build runs TypeScript project checks followed by Vite production build." : "The package build does not declare the expected TypeScript plus Vite build pipeline." },
    { name: "defaultDistOutput", status: defaultDistOutput ? "PASS" : "BLOCKED",
      detail: defaultDistOutput ? "No custom Vite build.outDir is declared; Vite's default output directory is dist." : "A custom Vite build.outDir exists and needs explicit release-path review." },
    { name: "htmlApplicationEntry", status: htmlEntry ? "PASS" : "BLOCKED",
      detail: htmlEntry ? "index.html contains the expected root element and src/main.tsx module entry." : "The tracked HTML entry does not match the expected SPA root/module entry." },
    { name: "distIgnoredFromGit", status: distIgnored ? "PASS" : "BLOCKED",
      detail: distIgnored ? "dist is ignored by Git; a built artifact is not implicitly treated as source." : "dist is not explicitly ignored by Git." },
    { name: "publicReleaseAssetAllowlist", status: publicReleaseAssetPolicy ? "PASS" : "BLOCKED",
      detail: publicReleaseAssetPolicy ? "Production build disables bulk public-directory copying and emits only favicon.svg and icons.svg from the explicit allowlist." : "Production build does not prove that only explicitly approved public assets are emitted; public/evidence may leak into dist." },
    { name: "publicDirectoryAvailableForDev", status: publicDirectoryAvailableForDev ? "PASS" : "BLOCKED",
      detail: publicDirectoryAvailableForDev ? "The normal Vite public directory remains available to the development server." : "Vite publicDir is disabled, which would break development-time public asset access." },
    { name: "noCaddyDeploymentAutomation", status: noCaddyDeploymentScript ? "PASS" : "BLOCKED",
      detail: noCaddyDeploymentScript ? "No Caddy deployment/install/release package script is declared." : "A Caddy deployment/install/release package script exists and requires separate review." }
  ];
  return {
    artifactPath: defaultDistOutput ? "dist/" : "unresolved",
    artifactVerified: false,
    deploymentAuthorized: false,
    overallStatus: gates.every(gate => gate.status === "PASS") ? "SOURCE_CONTRACT_PASS_ARTIFACT_UNVERIFIED" : "BLOCKED",
    gates
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const packageJson = JSON.parse(readUtf8(resolve(repoRoot, "package.json")) || "{}");
  const viteConfig = readUtf8(resolve(repoRoot, "vite.config.ts"));
  const indexHtml = readUtf8(resolve(repoRoot, "index.html"));
  const gitignore = readUtf8(resolve(repoRoot, ".gitignore"));
  const report = assessStaticSpaRelease({ packageJson, viteConfig, indexHtml, gitignore });
  console.log("MysticOS Static SPA Release Contract - SOURCE AUDIT (READ ONLY)");
  console.log("[INFO] Reads only package metadata, Vite config, index.html and .gitignore.");
  console.log("[INFO] Does not run a build, inspect dist, calculate artifact hashes, change ACLs, copy files or deploy.");
  console.log("[INFO] Expected artifact path: " + report.artifactPath);
  for (const gate of report.gates) console.log("[" + gate.status + "] " + gate.name + ": " + gate.detail);
  console.log("[BLOCKED] Artifact verification: not performed. Deployment authorization: not granted.");
  process.exit(report.overallStatus === "SOURCE_CONTRACT_PASS_ARTIFACT_UNVERIFIED" ? 0 : 2);
}
