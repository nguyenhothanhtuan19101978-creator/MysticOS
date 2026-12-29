import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { mysticNumberLabLiveDataVitePlugin } from "./tools/mystic-number-lab/xsmb-live-data-vite-plugin.ts";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";

import { NodeCouncilBicanhCodeEvidenceProvider } from "./src/core/bicanh/evidence/retrieval/NodeCouncilBicanhCodeEvidenceProvider.js";
import {
  injectMysticosReleaseMarker,
  resolveMysticosReleaseId,
} from "./scripts/release-marker.mjs";

import { CouncilRealityInspectionNodeHandler } from "./src/core/bicanh/consultation/reality/CouncilRealityInspectionNodeHandler.js";
import { LiveBrowserRealityProofArtifactProducer } from "./src/core/bicanh/evidence/artifact/BrowserRealityProofArtifactProducer.js";
import { CouncilRealityInspectionFileIdempotencyStore } from "./src/core/bicanh/consultation/reality/CouncilRealityInspectionFileIdempotencyStore.js";

const MAX_CODE_EVIDENCE_REQUEST_BYTES = 8 * 1024;
const PUBLIC_RELEASE_ASSETS = ["favicon.svg", "icons.svg"] as const;

function mysticosBuildIntegrityPlugin(): import("vite").Plugin {
  let transformedReleaseId: string | undefined;
  const resolveReleaseId = () => {
    let gitRevision: string;
    try {
      gitRevision = execFileSync("git", ["rev-parse", "HEAD"], {
        encoding: "utf8",
      }).trim();
    } catch {
      throw new Error(
        "Unable to resolve the checked-out Git commit SHA for the release ID.",
      );
    }
    return resolveMysticosReleaseId({
      gitRevision,
      declaredRevision: process.env.MYSTICOS_SOURCE_REVISION,
    });
  };

  return {
    name: "mysticos-build-integrity",
    apply: "build",
    transformIndexHtml(html) {
      const releaseId = resolveReleaseId();
      transformedReleaseId = releaseId;
      return injectMysticosReleaseMarker(html, releaseId);
    },
    closeBundle() {
      const sourceRevision = resolveReleaseId();
      if (!transformedReleaseId || transformedReleaseId !== sourceRevision) {
        throw new Error(
          "The release marker does not match the build source revision.",
        );
      }
      const distDirectory = resolve(process.cwd(), "dist");
      const metadataDirectory = resolve(process.cwd(), "release-metadata");
      mkdirSync(metadataDirectory, { recursive: true });
      const files: Array<{ file: string; hash: string; bytes: number }> = [];
      const walk = (directory: string, prefix = "") => {
        for (const entry of readdirSync(directory, {
          withFileTypes: true,
        }).sort((a, b) => a.name.localeCompare(b.name))) {
          const absolute = resolve(directory, entry.name);
          const relative = [prefix, entry.name].filter(Boolean).join("/");
          if (entry.isSymbolicLink())
            throw new Error(
              "Build output contains a symbolic link: " + relative,
            );
          if (entry.isDirectory()) {
            walk(absolute, relative);
            continue;
          }
          if (!entry.isFile())
            throw new Error(
              "Build output contains a non-regular file: " + relative,
            );
          const bytes = readFileSync(absolute);
          files.push({
            file: relative,
            hash: "sha256:" + createHash("sha256").update(bytes).digest("hex"),
            bytes: bytes.byteLength,
          });
        }
      };
      walk(distDirectory);
      files.sort((a, b) => a.file.localeCompare(b.file));
      if (files.length === 0)
        throw new Error("Build output contains no payload files.");
      writeFileSync(
        resolve(metadataDirectory, "mysticos-build-integrity.json"),
        JSON.stringify(
          {
            schemaVersion: 2,
            algorithm: "sha256",
            sourceRevision,
            coverage: {
              root: "dist",
              fileCount: files.length,
            },
            files,
          },
          null,
          2,
        ) + "\n",
      );
    },
  };
}

function mysticosStaticPublicAssetsPlugin(): import("vite").Plugin {
  return {
    name: "mysticos-static-public-assets",
    apply: "build",
    generateBundle() {
      for (const fileName of PUBLIC_RELEASE_ASSETS) {
        this.emitFile({
          type: "asset",
          fileName,
          source: readFileSync(resolve(process.cwd(), "public", fileName)),
        });
      }
    },
  };
}
const excelCsdlServiceToken = process.env.MYSTICOS_EXCEL_CSDL_SERVICE_TOKEN;
const excelCsdlServicePort = process.env.MYSTICOS_EXCEL_CSDL_PORT ?? "5177";
const excelEncryptionServiceToken =
  process.env.MYSTICOS_EXCEL_ENCRYPTION_SERVICE_TOKEN;
const excelEncryptionServicePort =
  process.env.MYSTICOS_EXCEL_ENCRYPTION_PORT ?? "5178";
const zaloAuthDevBridge =
  process.env.VITE_MYSTICOS_ZALO_AUTH_DEV_BRIDGE === "true";
const zaloAuthPort = process.env.MYSTICOS_ZALO_AUTH_PORT ?? "5179";
const founderAuthDevBridge =
  process.env.VITE_MYSTICOS_FOUNDER_AUTH_DEV_BRIDGE === "true";
const founderAuthPort = process.env.MYSTICOS_FOUNDER_AUTH_PORT ?? "5176";

function councilCodeEvidencePlugin() {
  return {
    name: "mysticos-council-code-evidence",

    configureServer(server: import("vite").ViteDevServer) {
      const provider = new NodeCouncilBicanhCodeEvidenceProvider();

      server.middlewares.use(
        "/__mysticos/council/code-evidence",
        async (req, res) => {
          res.setHeader("Cache-Control", "no-store");
          res.setHeader("X-Content-Type-Options", "nosniff");

          const sendJson = (status: number, body: unknown) => {
            res.statusCode = status;
            res.setHeader("Content-Type", "application/json; charset=utf-8");
            res.end(JSON.stringify(body));
          };

          if (req.method !== "POST") {
            res.setHeader("Allow", "POST");
            sendJson(405, {
              error: "Method Not Allowed",
            });
            return;
          }

          try {
            const chunks: Buffer[] = [];
            let size = 0;

            for await (const chunk of req) {
              const part = Buffer.from(chunk);
              size += part.byteLength;

              if (size > MAX_CODE_EVIDENCE_REQUEST_BYTES) {
                sendJson(413, {
                  error: "Request body too large",
                });
                return;
              }

              chunks.push(part);
            }

            let body: unknown;

            try {
              body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
            } catch {
              sendJson(400, {
                error: "Invalid JSON body",
              });
              return;
            }

            if (
              typeof body !== "object" ||
              body === null ||
              Array.isArray(body) ||
              typeof (body as { question?: unknown }).question !== "string" ||
              !(body as { question: string }).question.trim()
            ) {
              sendJson(400, {
                error: "question is required",
              });
              return;
            }

            const evidence = provider.capture(
              (body as { question: string }).question,
            );

            sendJson(200, evidence);
          } catch {
            if (!res.writableEnded) {
              sendJson(500, {
                error: "Code evidence capture failed",
              });
            }
          }
        },
      );
    },
  };
}

function councilRealityInspectionPlugin() {
  return {
    name: "mysticos-council-reality-inspection",

    configureServer(server: import("vite").ViteDevServer) {
      const targetUrl = process.env.MYSTICOS_REALITY_TARGET_URL;

      const allowedTargetHosts = (
        process.env.MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS ?? ""
      )
        .split(",")
        .map((host) => host.trim())
        .filter(Boolean);

      // Fail closed: do not expose the endpoint without explicit configuration.
      if (!targetUrl || allowedTargetHosts.length === 0) {
        return;
      }

      const idempotencyDirectory =
        process.env.MYSTICOS_REALITY_IDEMPOTENCY_STORE_DIR;

      const idempotencyEncryptionKey =
        process.env.MYSTICOS_REALITY_IDEMPOTENCY_ENCRYPTION_KEY;

      const idempotencyStore =
        idempotencyDirectory && idempotencyEncryptionKey
          ? new CouncilRealityInspectionFileIdempotencyStore({
              directory: resolve(idempotencyDirectory),
              encryptionKeyHex: idempotencyEncryptionKey,
            })
          : undefined;

      if (!idempotencyStore) {
        console.warn(
          "[council-reality-inspection] durable idempotency is not configured; operation-key requests will fail closed before capture",
        );
      }

      const handler = new CouncilRealityInspectionNodeHandler(
        new LiveBrowserRealityProofArtifactProducer({
          targetUrl,
          allowedTargetHosts,
          headless: true,
        }),
        { idempotencyStore },
      );

      server.middlewares.use(
        "/__mysticos/council/reality-inspection",
        async (req, res) => {
          await handler.handleHttp(req, res);
        },
      );
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    mysticNumberLabLiveDataVitePlugin(),
    councilCodeEvidencePlugin(),
    councilRealityInspectionPlugin(),
    mysticosStaticPublicAssetsPlugin(),
    mysticosBuildIntegrityPlugin(),
  ],

  build: {
    // Keep Vite public files available to the dev server, but never bulk-copy
    // the public directory into the production artifact. The build plugin
    // above emits only the explicitly approved static assets.
    copyPublicDir: false,
  },

  preview: {
    proxy: {
      ...(zaloAuthDevBridge
        ? {
            "/__mysticos/zalo": {
              target: `http://127.0.0.1:${zaloAuthPort}`,
              changeOrigin: false,
              secure: false,
            },
          }
        : {}),
      ...(founderAuthDevBridge
        ? {
            "/__mysticos/founder-auth": {
              target: `http://127.0.0.1:${founderAuthPort}`,
              changeOrigin: false,
              secure: false,
            },
          }
        : {}),
      ...(excelEncryptionServiceToken
        ? {
            "/__mysticos/excel-encryption": {
              target: `http://127.0.0.1:${excelEncryptionServicePort}`,
              changeOrigin: false,
              secure: false,
              headers: {
                Authorization: `Bearer ${excelEncryptionServiceToken}`,
              },
            },
          }
        : {}),
    },
  },

  server: {
    host: process.env.MYSTICOS_VITE_HOST ?? "127.0.0.1",
    port: Number(process.env.MYSTICOS_VITE_PORT ?? "5173"),
    strictPort: true,
    proxy: {
      "/__mysticos/council/reality-proof-verification": {
        target: "http://127.0.0.1:5175",
        changeOrigin: false,
        secure: true,
      },
      ...(excelEncryptionServiceToken
        ? {
            "/__mysticos/excel-encryption": {
              target: `http://127.0.0.1:${excelEncryptionServicePort}`,
              changeOrigin: false,
              secure: false,
              headers: {
                Authorization: `Bearer ${excelEncryptionServiceToken}`,
              },
            },
          }
        : {}),
      ...(zaloAuthDevBridge
        ? {
            "/__mysticos/zalo": {
              target: `http://127.0.0.1:${zaloAuthPort}`,
              changeOrigin: false,
              secure: false,
            },
          }
        : {}),
      ...(founderAuthDevBridge
        ? {
            "/__mysticos/founder-auth": {
              target: `http://127.0.0.1:${founderAuthPort}`,
              changeOrigin: false,
              secure: false,
            },
          }
        : {}),
      ...(excelCsdlServiceToken
        ? {
            "/__mysticos/excel-csdl/lookup": {
              target: `http://127.0.0.1:${excelCsdlServicePort}`,
              changeOrigin: false,
              secure: false,
              headers: {
                Authorization: `Bearer ${excelCsdlServiceToken}`,
              },
            },
          }
        : {}),
    },
  },
});
