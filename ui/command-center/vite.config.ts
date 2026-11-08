import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { CouncilRealityInspectionNodeHandler } from "./src/core/bicanh/consultation/reality/CouncilRealityInspectionNodeHandler.js";
import { LiveBrowserRealityProofArtifactProducer } from "./src/core/bicanh/evidence/artifact/BrowserRealityProofArtifactProducer.js";
import { resolve } from "node:path";
import { CouncilRealityInspectionFileIdempotencyStore } from "./src/core/bicanh/consultation/reality/CouncilRealityInspectionFileIdempotencyStore.js";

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
  plugins: [react(), councilRealityInspectionPlugin()],
  server: {
    proxy: {
      "/__mysticos/council/reality-proof-verification": {
        target: "http://127.0.0.1:5175",
        changeOrigin: false,
        secure: true,
      },
    },
  },
});
