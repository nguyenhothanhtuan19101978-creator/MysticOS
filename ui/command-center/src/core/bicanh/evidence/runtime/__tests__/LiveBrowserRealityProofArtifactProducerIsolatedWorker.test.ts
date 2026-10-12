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
              allowedTargetHosts: [host],
            });


          const artifact =
            await producer.produce();


          /*
           * Core Reality Proof identity.
           */
          expect(
            artifact,
          ).toMatchObject({
            kind:
              "BROWSER_REALITY_PROOF_ARTIFACT",

            version:
              "1.0",

            valid:
              true,

            source:
              "REAL_BROWSER_SCREENSHOT",

            url:
              targetUrl,

            realityState:
              "OBSERVED",

            confidence:
              "HIGH",
          });


          /*
           * Proof flags.
           *
           * Every condition required by
           * DefaultBrowserRealityProofArtifactBuilder
           * must be satisfied.
           */
          expect(
            artifact.proof,
          ).toMatchObject({
            screenshotPresent:
              true,

            pngSignatureValid:
              true,

            viewportValid:
              true,

            browserRealityReachable:
              true,

            evidenceAccepted:
              true,
          });


          expect(
            artifact.proof.screenshotPresent,
          ).toBe(true);

          expect(
            artifact.proof.pngSignatureValid,
          ).toBe(true);

          expect(
            artifact.proof.viewportValid,
          ).toBe(true);

          expect(
            artifact.proof.browserRealityReachable,
          ).toBe(true);

          expect(
            artifact.proof.evidenceAccepted,
          ).toBe(true);


          /*
           * Artifact identity and capture metadata.
           */
          expect(
            artifact.proofId,
          ).toMatch(
            /^browser-reality-/,
          );

          expect(
            artifact.capturedAt,
          ).toBeTruthy();

          expect(
            artifact.capturedAt,
          ).toEqual(
            expect.any(String),
          );

          expect(
            artifact.title,
          ).toBeTruthy();


          /*
           * Real browser content evidence.
           */
          expect(
            artifact.content,
          ).toBeDefined();

          expect(
            artifact.content,
          ).toMatchObject({
            visibleText:
              expect.any(String),

            headings:
              expect.any(Array),

            counts: {
              headings:
                expect.any(Number),

              interactive:
                expect.any(Number),

              totalElements:
                expect.any(Number),
            },
          });


          /*
           * Browser viewport evidence.
           */
          expect(
            artifact.viewport,
          ).toMatchObject({
            width:
              expect.any(Number),

            height:
              expect.any(Number),
          });


          expect(
            artifact.viewport.width,
          ).toBeGreaterThan(0);

          expect(
            artifact.viewport.height,
          ).toBeGreaterThan(0);


          /*
           * Reality observation signals.
           */
          expect(
            artifact.signals,
          ).toEqual(
            expect.any(Array),
          );

          expect(
            artifact.signals.length,
          ).toBeGreaterThan(0);

        } finally {

          await browserServer.close();

        }

      },
      30000,
    );

  },
);
