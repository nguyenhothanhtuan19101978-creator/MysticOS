import { describe, expect, it } from "vitest";
import { createServer } from "vite";
import viteConfig from "../../../../../../vite.config";
import { LiveBrowserRealityProofArtifactProducer } from "../../artifact/BrowserRealityProofArtifactProducer.js";
describe("LiveBrowserRealityProofArtifactProducer diagnostic", () => {
  it(
    "produces browser reality proof against a separate Vite server",
    async () => {
      const host = "127.0.0.1";
      const browserPort = 5192;

      const browserPlugins = (
        viteConfig.plugins ?? []
      ).filter(
        (plugin) =>
          !(
            typeof plugin === "object" &&
            plugin !== null &&
            !Array.isArray(plugin) &&
            "name" in plugin &&
            plugin.name ===
              "mysticos-council-code-evidence"
          ),
      );

      const browserServer =
        await createServer({
          ...viteConfig,
          plugins: browserPlugins,
          server: {
            ...(viteConfig.server ?? {}),
            host,
            port: browserPort,
            strictPort: true,
          },
        });

      await browserServer.listen();

      try {
        const targetUrl =
          `http://${host}:${browserPort}/`;

        console.log(
          "=== PRODUCER DIAGNOSTIC TARGET ===",
          targetUrl,
        );

        const producer =
          new LiveBrowserRealityProofArtifactProducer({
            targetUrl,
          });

        console.log(
          "=== PRODUCER DIAGNOSTIC PRODUCE START ===",
        );

        const artifact =
          await producer.produce();

        console.log(
          "=== PRODUCER DIAGNOSTIC PRODUCE COMPLETE ===",
          {
            valid: artifact.valid,
            url: artifact.url,
          },
        );

        expect(artifact).toBeDefined();
        expect(artifact.url).toBe(targetUrl);
      } finally {
        await browserServer.close();
      }
    },
    15000,
  );
});