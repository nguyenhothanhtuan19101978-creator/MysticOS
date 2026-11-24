import { describe, expect, it } from "vitest";
import { assessStaticSpaRelease } from "../../scripts/audit-static-spa-release.mjs";

const input = {
  packageJson: {
    scripts: {
      build: "node ./node_modules/typescript/bin/tsc -b && node ./node_modules/vite/bin/vite.js build",
      preview: "npm run mysticos:bootstrap -- preview"
    }
  },
  viteConfig: String.raw`const PUBLIC_RELEASE_ASSETS = ["favicon.svg", "icons.svg"] as const;
function mysticosStaticPublicAssetsPlugin() {
  return { generateBundle() {
    this.emitFile({ type: "asset", fileName, source: readFileSync(path) });
  } };
}
export default defineConfig({
  plugins: [react(), mysticosStaticPublicAssetsPlugin()],
  build: { copyPublicDir: false },
  server: { host: "127.0.0.1" }
});`,
  indexHtml: '<div id="root"></div><script type="module" src="/src/main.tsx"></script>',
  gitignore: "node_modules\ndist\ndist-ssr\n"
};

describe("static SPA release source contract", () => {
  it("recognizes the TypeScript and Vite build pipeline and default dist output", () => {
    const report = assessStaticSpaRelease(input);
    expect(report.overallStatus).toBe("SOURCE_CONTRACT_PASS_ARTIFACT_UNVERIFIED");
    expect(report.artifactPath).toBe("dist/");
    expect(report.artifactVerified).toBe(false);
    expect(report.deploymentAuthorized).toBe(false);
  });

  it("blocks a build pipeline that no longer runs Vite production build", () => {
    const report = assessStaticSpaRelease({
      ...input,
      packageJson: { scripts: { ...input.packageJson.scripts, build: "tsc -b" } }
    });
    expect(report.gates.find(gate => gate.name === "typescriptAndViteBuild").status).toBe("BLOCKED");
  });

  it("blocks a custom output directory until its release path is reviewed", () => {
    const report = assessStaticSpaRelease({
      ...input,
      viteConfig: 'export default defineConfig({ build: { outDir: "release" } });'
    });
    expect(report.gates.find(gate => gate.name === "defaultDistOutput").status).toBe("BLOCKED");
  });

  it("blocks a changed SPA HTML entry", () => {
    const report = assessStaticSpaRelease({ ...input, indexHtml: "<main>missing app entry</main>" });
    expect(report.gates.find(gate => gate.name === "htmlApplicationEntry").status).toBe("BLOCKED");
  });



  it("blocks production builds that bulk-copy public or expand the public asset allowlist", () => {
    const bulkCopy = assessStaticSpaRelease({
      ...input,
      viteConfig: input.viteConfig.replace("copyPublicDir: false", "copyPublicDir: true")
    });
    expect(bulkCopy.gates.find(gate => gate.name === "publicReleaseAssetAllowlist").status).toBe("BLOCKED");

    const publicEvidence = assessStaticSpaRelease({
      ...input,
      viteConfig: input.viteConfig.replace('"icons.svg"', '"icons.svg", "evidence/read-live-dashboard.mjs"')
    });
    expect(publicEvidence.gates.find(gate => gate.name === "publicReleaseAssetAllowlist").status).toBe("BLOCKED");
  });

  it("preserves the public directory for Vite development serving", () => {
    const report = assessStaticSpaRelease({
      ...input,
      viteConfig: input.viteConfig.replace(
        "build: { copyPublicDir: false }",
        'publicDir: false, build: { copyPublicDir: false }'
      )
    });
    expect(report.gates.find(gate => gate.name === "publicDirectoryAvailableForDev").status).toBe("BLOCKED");
  });

  it("blocks when dist is no longer ignored by Git", () => {
    const report = assessStaticSpaRelease({ ...input, gitignore: "node_modules\n" });
    expect(report.gates.find(gate => gate.name === "distIgnoredFromGit").status).toBe("BLOCKED");
  });
});
