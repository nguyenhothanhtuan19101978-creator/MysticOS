import { createServer, type Server } from "node:http";

import { afterEach, describe, expect, it, vi } from "vitest";

import { PlaywrightBrowserRuntimeOwner } from "../runtime/PlaywrightBrowserRuntimeOwner.js";
import { LiveBrowserRealityProofArtifactProducer } from "./BrowserRealityProofArtifactProducer.js";

let server: Server | undefined;

async function startEvidenceServer(): Promise<string> {
  server = createServer((_request, response) => {
    response.writeHead(200, {
      "content-type": "text/html; charset=utf-8",
    });

    response.end(
      "<!doctype html><html><head><title>MysticOS Browser Reality</title></head>" +
        "<body><main><h1>COUNCIL_REAL_BROWSER_EVIDENCE_001</h1><p>Authoritative browser reality evidence.</p></main></body></html>",
    );
  });

  await new Promise<void>((resolve, reject) => {
    server!.once("error", reject);
    server!.listen(0, "127.0.0.1", () => resolve());
  });

  const address = server.address();

  if (!address || typeof address === "string") {
    throw new Error("REAL_BROWSER_TEST_SERVER_ADDRESS_UNAVAILABLE");
  }

  return `http://127.0.0.1:${address.port}/`;
}

afterEach(async () => {
  if (!server) return;

  await new Promise<void>((resolve, reject) => {
    server!.close((error) => {
      server = undefined;

      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });

  vi.restoreAllMocks();
});

describe("LiveBrowserRealityProofArtifactProducer", () => {
  it("produces browser reality through an owned runtime without CDP", async () => {
    const targetUrl = await startEvidenceServer();

    const producer = new LiveBrowserRealityProofArtifactProducer({
      targetUrl,
      allowedTargetHosts: ["127.0.0.1"],
    });

    const capture = await producer.produceCapture();
    const artifact = capture.artifact;

    expect(artifact.kind).toBe("BROWSER_REALITY_PROOF_ARTIFACT");
    expect(capture.screenshot.mimeType).toBe("image/png");
    expect(capture.screenshot.imageData).toMatch(/^data:image\/png;base64,/);
    expect(capture.screenshot.url).toBe(artifact.url);
    expect(capture.screenshot.title).toBe(artifact.title);
    expect(capture.screenshot.capturedAt).toBe(artifact.capturedAt);
    expect(capture.screenshot.viewport).toEqual(artifact.viewport);
    expect(capture.runtimeObservation.source.url).toBe(artifact.url);
    expect(capture.runtimeObservation.source.title).toBe(artifact.title);

    expect(artifact.version).toBe("1.0");
    expect(artifact.valid).toBe(true);
    expect(artifact.source).toBe("REAL_BROWSER_SCREENSHOT");
    expect(artifact.url).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/$/);
    expect(artifact.title).toBe("MysticOS Browser Reality");
    expect(artifact.viewport.width).toBeGreaterThan(0);
    expect(artifact.viewport.height).toBeGreaterThan(0);
    expect(artifact.realityState).toBe("OBSERVED");
    expect(artifact.confidence).toBe("HIGH");
    expect(artifact.proof.screenshotPresent).toBe(true);
    expect(artifact.proof.pngSignatureValid).toBe(true);
    expect(artifact.proof.viewportValid).toBe(true);
    expect(artifact.proof.browserRealityReachable).toBe(true);
    expect(artifact.proof.evidenceAccepted).toBe(true);

    expect(JSON.stringify(artifact)).toContain(
      "COUNCIL_REAL_BROWSER_EVIDENCE_001",
    );
  }, 15000);

  it("rejects when browser cleanup fails after artifact production", async () => {
    const targetUrl = await startEvidenceServer();
    const cleanupError = new Error("TEST_CLEANUP_FAILURE");

    const originalStop = PlaywrightBrowserRuntimeOwner.prototype.stop;

    const stopSpy = vi
      .spyOn(PlaywrightBrowserRuntimeOwner.prototype, "stop")
      .mockImplementation(async function (this: PlaywrightBrowserRuntimeOwner) {
        // Perform real cleanup first to avoid leaking the browser.
        await originalStop.call(this);

        // Simulate cleanup reporting failure after the browser is closed.
        throw cleanupError;
      });

    const producer = new LiveBrowserRealityProofArtifactProducer({
      targetUrl,
      allowedTargetHosts: ["127.0.0.1"],
    });

    await expect(producer.produce()).rejects.toBe(cleanupError);

    expect(stopSpy).toHaveBeenCalledOnce();
  }, 15000);
});
