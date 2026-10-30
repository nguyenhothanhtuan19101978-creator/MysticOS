import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { CouncilRealityInspectionNodeHandler } from "./src/core/bicanh/consultation/reality/CouncilRealityInspectionNodeHandler.js";
import { LiveBrowserRealityProofArtifactProducer } from "./src/core/bicanh/evidence/artifact/BrowserRealityProofArtifactProducer.js";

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

      const handler = new CouncilRealityInspectionNodeHandler(
        new LiveBrowserRealityProofArtifactProducer({
          targetUrl,
          allowedTargetHosts,
          headless: true,
        }),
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
