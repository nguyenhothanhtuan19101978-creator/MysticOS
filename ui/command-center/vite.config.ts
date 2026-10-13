
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

import { NodeCouncilBicanhCodeEvidenceProvider } from "./src/core/bicanh/evidence/retrieval/NodeCouncilBicanhCodeEvidenceProvider.js";

import { CouncilRealityInspectionNodeHandler } from "./src/core/bicanh/consultation/reality/CouncilRealityInspectionNodeHandler.js";

import { LiveBrowserRealityProofArtifactProducer } from "./src/core/bicanh/evidence/artifact/BrowserRealityProofArtifactProducer.js";

import { LiveCouncilBicanhRealityProofVerificationProvider } from "./src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.js";

import { HttpRealityProofAttestationExchange } from "./src/core/bicanh/evidence/verification/HttpRealityProofAttestationExchange.js";

const REALITY_PROOF_BRIDGE_PATH =
  "/__mysticos/council/reality-proof-verification";

const MAX_REALITY_PROOF_REQUEST_BYTES = 8 * 1024;

function sendJson(
  res: import("node:http").ServerResponse,
  status: number,
  body: unknown,
): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.end(JSON.stringify(body));
}

export default defineConfig({
  plugins: [
    react(),

    {
      name: "mysticos-council-code-evidence",

      configureServer(server) {
        const provider = new NodeCouncilBicanhCodeEvidenceProvider();

        const realityTargetUrl =
          process.env.MYSTICOS_REALITY_TARGET_URL ??
          "http://localhost:5173/";

        const realityAllowedTargetHosts =
          process.env.MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS
            ?.split(",")
            .map((host) => host.trim().toLowerCase())
            .filter(Boolean) ?? [];

        const realityInspectionHandler =
          new CouncilRealityInspectionNodeHandler(
            new LiveBrowserRealityProofArtifactProducer({
              targetUrl: realityTargetUrl,
              allowedTargetHosts: realityAllowedTargetHosts,
              headless: true,
            }),
          );

        // Existing middleware: Council code evidence.
        server.middlewares.use(
          "/__mysticos/council/code-evidence",
          async (req, res) => {
            res.setHeader("Cache-Control", "no-store");
            res.setHeader("X-Content-Type-Options", "nosniff");

            if (req.method !== "POST") {
              res.setHeader("Allow", "POST");
              sendJson(res, 405, {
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

                if (size > MAX_REALITY_PROOF_REQUEST_BYTES) {
                  sendJson(res, 413, {
                    error: "Request body too large",
                  });
                  return;
                }

                chunks.push(part);
              }

              const body: unknown = JSON.parse(
                Buffer.concat(chunks).toString("utf8"),
              );

              if (
                typeof body !== "object" ||
                body === null ||
                Array.isArray(body) ||
                typeof (body as { question?: unknown }).question !==
                  "string" ||
                !(body as { question: string }).question.trim()
              ) {
                sendJson(res, 400, {
                  error: "question is required",
                });
                return;
              }

              const evidence = await provider.capture(
                (body as { question: string }).question,
              );

              sendJson(res, 200, evidence);
            } catch {
              sendJson(res, 500, {
                error: "Code evidence capture failed",
              });
            }
          },
        );

        // Existing middleware: Reality inspection.
        server.middlewares.use(
          "/__mysticos/council/reality-inspection",
          async (req, res) => {
            await realityInspectionHandler.handleHttp(req, res);
          },
        );

        // Development-only bridge. It never exposes the verifier token or
        // public key to browser code; signature verification stays in Node.
        server.middlewares.use(
          REALITY_PROOF_BRIDGE_PATH,
          async (req, res) => {
            res.setHeader("Cache-Control", "no-store");
            res.setHeader("X-Content-Type-Options", "nosniff");
            res.setHeader("Vary", "Origin");

            if (
              process.env.MYSTICOS_REALITY_PROOF_DEV_BRIDGE !== "true"
            ) {
              sendJson(res, 404, {
                error: "Reality Proof bridge is disabled",
              });
              return;
            }

            if (req.method !== "POST") {
              res.setHeader("Allow", "POST");
              sendJson(res, 405, {
                error: "Method Not Allowed",
              });
              return;
            }

            // Require an exact same-origin request.
            const origin = req.headers.origin;
            const host = req.headers.host;

            try {
              if (
                typeof origin !== "string" ||
                typeof host !== "string" ||
                new URL(origin).host.toLowerCase() !==
                  host.toLowerCase()
              ) {
                sendJson(res, 403, {
                  error: "Same-origin request required",
                });
                return;
              }
            } catch {
              sendJson(res, 403, {
                error: "Same-origin request required",
              });
              return;
            }

            const contentType = req.headers["content-type"] ?? "";

            if (
              !contentType
                .toLowerCase()
                .startsWith("application/json")
            ) {
              sendJson(res, 415, {
                error: "JSON content type required",
              });
              return;
            }

            const declaredLength = Number(
              req.headers["content-length"] ?? 0,
            );

            if (
              !Number.isSafeInteger(declaredLength) ||
              declaredLength < 0 ||
              declaredLength > MAX_REALITY_PROOF_REQUEST_BYTES
            ) {
              sendJson(res, 413, {
                error: "Request body too large",
              });
              return;
            }

            const targetUrl =
              process.env.MYSTICOS_REALITY_TARGET_URL?.trim();

            const expectedFingerprint =
              process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT?.trim();

            const publicKey = process.env.MYSTICOS_REALITY_PUBLIC_KEY_PEM
              ?.trim()
              .replace(/\\n/g, "\n");

            const accessToken =
              process.env.MYSTICOS_REALITY_ACCESS_TOKEN?.trim();

            if (
              !targetUrl ||
              !expectedFingerprint ||
              !/^[a-f0-9]{64}$/i.test(expectedFingerprint) ||
              !publicKey ||
              !accessToken ||
              accessToken.length < 32
            ) {
              sendJson(res, 503, {
                error: "Reality Proof verification is not configured",
              });
              return;
            }

            try {
              const chunks: Buffer[] = [];
              let size = 0;

              for await (const chunk of req) {
                const part = Buffer.from(chunk);
                size += part.byteLength;

                if (size > MAX_REALITY_PROOF_REQUEST_BYTES) {
                  sendJson(res, 413, {
                    error: "Request body too large",
                  });
                  return;
                }

                chunks.push(part);
              }

              const body: unknown = JSON.parse(
                Buffer.concat(chunks).toString("utf8"),
              );

              if (
                typeof body !== "object" ||
                body === null ||
                Array.isArray(body) ||
                typeof (body as { resource?: unknown }).resource !==
                  "string" ||
                !(body as { resource: string }).resource.trim()
              ) {
                sendJson(res, 400, {
                  error: "A resource URL is required",
                });
                return;
              }

              const exchange =
                new HttpRealityProofAttestationExchange({
                  accessToken,
                  ...(process.env.MYSTICOS_REALITY_VERIFIER_URL
                    ? {
                        baseUrl:
                          process.env.MYSTICOS_REALITY_VERIFIER_URL,
                      }
                    : {}),
                });

              const verifier =
                new LiveCouncilBicanhRealityProofVerificationProvider({
                  targetUrl,
                  expectedFingerprint,
                  attestationPublicKey: publicKey,
                  attestationExchange: exchange,
                });

              const result = await verifier.verify(
                (body as { resource: string }).resource,
              );

              if (result === null) {
                sendJson(res, 503, {
                  error: "Reality Proof verification is unavailable",
                });
                return;
              }

              sendJson(res, 200, result);
            } catch {
              // Do not expose internal exceptions, secrets, or stack traces.
              if (!res.writableEnded) {
                sendJson(res, 503, {
                  error: "Reality Proof verification failed",
                });
              }
            }
          },
        );
      },
    },
  ],

  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("three") || id.includes("@react-three")) {
              return "vendor-three";
            }

            if (id.includes("react") || id.includes("react-dom")) {
              return "vendor-react";
            }

            return "vendor";
          }
        },
      },
    },
  },
});
