import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

import {
  NodeCouncilBicanhCodeEvidenceProvider,
} from "./src/core/bicanh/evidence/retrieval/NodeCouncilBicanhCodeEvidenceProvider.js";

import {
  CouncilRealityInspectionNodeHandler,
} from "./src/core/bicanh/consultation/reality/CouncilRealityInspectionNodeHandler.js";

import {
  LiveBrowserRealityProofArtifactProducer,
} from "./src/core/bicanh/evidence/artifact/BrowserRealityProofArtifactProducer.js";

export default defineConfig({
  plugins: [
    react(),

    {
      name: "mysticos-council-code-evidence",

      configureServer(server) {
        const provider =
          new NodeCouncilBicanhCodeEvidenceProvider();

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

        server.middlewares.use(
          "/__mysticos/council/code-evidence",
          async (req, res) => {
            if (req.method !== "POST") {
              res.statusCode = 405;
              res.setHeader(
                "Content-Type",
                "application/json",
              );

              res.end(
                JSON.stringify({
                  error: "Method Not Allowed",
                }),
              );

              return;
            }

            try {
              const chunks: Buffer[] = [];

              for await (const chunk of req) {
                chunks.push(
                  Buffer.from(chunk),
                );
              }

              const body =
                JSON.parse(
                  Buffer.concat(chunks)
                    .toString("utf8"),
                ) as {
                  question?: string;
                };

              if (
                typeof body.question !== "string" ||
                body.question.trim().length === 0
              ) {
                res.statusCode = 400;
                res.setHeader(
                  "Content-Type",
                  "application/json",
                );

                res.end(
                  JSON.stringify({
                    error: "question is required",
                  }),
                );

                return;
              }

              const evidence =
                await provider.capture(
                  body.question,
                );

              res.statusCode = 200;
              res.setHeader(
                "Content-Type",
                "application/json",
              );

              res.end(
                JSON.stringify(evidence),
              );
            } catch (error) {
              res.statusCode = 500;
              res.setHeader(
                "Content-Type",
                "application/json",
              );

              res.end(
                JSON.stringify({
                  error:
                    error instanceof Error
                      ? error.message
                      : "Code evidence capture failed",
                }),
              );
            }
          },
        );

        server.middlewares.use(
          "/__mysticos/council/reality-inspection",
          async (req, res) => {
            await realityInspectionHandler.handleHttp(
              req,
              res,
            );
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
            if (
              id.includes("three") ||
              id.includes("@react-three")
            ) {
              return "vendor-three";
            }

            if (
              id.includes("react") ||
              id.includes("react-dom")
            ) {
              return "vendor-react";
            }

            return "vendor";
          }
        },
      },
    },
  },
});
