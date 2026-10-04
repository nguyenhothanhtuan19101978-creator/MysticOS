import {
  describe,
  expect,
  it,
} from "vitest";

import {
  createServer,
} from "vite";

import viteConfig from "../../../../../../vite.config";

import {
  LiveBrowserRealityProofArtifactProducer,
} from "../../artifact/BrowserRealityProofArtifactProducer.js";


describe(
  "LiveBrowserRealityProofArtifactProducer isolated worker",
  () => {

    it(
      "produces browser reality proof against isolated Vite runtime",
      async () => {

        const host =
          "127.0.0.1";

        const browserPort =
          5192;

        const targetUrl =
          `http://${host}:${browserPort}/e2e-reality.html`;


        const browserPlugins =
          (
            viteConfig.plugins ?? []
          )
          .filter(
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
            root:
              process.cwd(),

            plugins:
              browserPlugins,

            server: {
              host,
              port:
                browserPort,
              strictPort:
                true,
              hmr:
                false,
              watch: {
                ignored:
                  ["**/*"],
              },
            },

            logLevel:
              "error",
          });


        await browserServer.listen();


        try {

          const producer =
            new LiveBrowserRealityProofArtifactProducer({
              targetUrl,
            });


          const artifact =
            await producer.produce();


          expect(
            artifact,
          ).toMatchObject({
            valid:
              true,

            url:
              targetUrl,
          });


          expect(
            artifact.content,
          ).toBeDefined();


          expect(
            artifact.proof.screenshotPresent,
          ).toBe(true);

        } finally {

          await browserServer.close();

        }

      },
      30000,
    );

  },
);