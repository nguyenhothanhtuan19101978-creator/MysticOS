import { describe, expect, it } from "vitest";

import { BrowserScreenshotRealityInterpreter } from "../interpretation/BrowserScreenshotRealityInterpreter.js";
import { BrowserScreenshotRealityObserver } from "../observation/BrowserScreenshotRealityObserver.js";
import { BrowserRealityEvidenceAssembler } from "../assembly/BrowserRealityEvidenceAssembler.js";
import { BrowserRealityEvidenceConsumer } from "../consumer/BrowserRealityEvidenceConsumer.js";

describe("RealBrowserEvidenceChain", () => {
  it("proves the complete real-browser evidence chain", () => {
    const interpreter =
      new BrowserScreenshotRealityInterpreter();

    const observer =
      new BrowserScreenshotRealityObserver();

    const assembler =
      new BrowserRealityEvidenceAssembler();

    const consumer =
      new BrowserRealityEvidenceConsumer();

    const interpretation = interpreter.interpret({
      imageData:
        "data:image/png;base64,iVBORw0KGgo=",
      mimeType: "image/png",
      url: "http://127.0.0.1:5173/",
      title: "command-center",
      capturedAt: "2026-08-23T10:59:55.547Z",
      viewport: {
        width: 1041,
        height: 477,
      },
    });

    const observation = observer.observe({
      interpretation,
    });

    const assembly = assembler.assemble({
      interpretation,
      observation,
    });

    const record = consumer.consume(assembly);

    expect(interpretation.valid).toBe(true);

    expect(observation.realityState).toBe(
      "OBSERVED",
    );

    expect(observation.confidence).toBe(
      "HIGH",
    );

    expect(assembly.kind).toBe(
      "REALITY_EVIDENCE_ASSEMBLY",
    );

    expect(assembly.valid).toBe(true);

    expect(record.kind).toBe(
      "REALITY_EVIDENCE_RECORD",
    );

    expect(record.accepted).toBe(true);

    expect(record.source).toBe(
      "REAL_BROWSER_SCREENSHOT",
    );

    expect(record.url).toBe(
      "http://127.0.0.1:5173/",
    );

    expect(record.title).toBe(
      "command-center",
    );

    expect(record.viewport).toEqual({
      width: 1041,
      height: 477,
    });
  });

  it("does not promote an invalid browser reality chain", () => {
    const interpreter =
      new BrowserScreenshotRealityInterpreter();

    const observer =
      new BrowserScreenshotRealityObserver();

    const assembler =
      new BrowserRealityEvidenceAssembler();

    const consumer =
      new BrowserRealityEvidenceConsumer();

    const interpretation = interpreter.interpret({
      imageData: "",
      mimeType: "image/png",
      url: "chrome-error://chromewebdata/",
      title: "localhost",
      capturedAt: "2026-08-23T10:32:34.106Z",
      viewport: {
        width: 0,
        height: 0,
      },
    });

    const observation = observer.observe({
      interpretation,
    });

    const assembly = assembler.assemble({
      interpretation,
      observation,
    });

    const record = consumer.consume(assembly);

    expect(interpretation.valid).toBe(false);

    expect(observation.realityState).toBe(
      "UNAVAILABLE",
    );

    expect(observation.confidence).toBe(
      "LOW",
    );

    expect(assembly.valid).toBe(false);

    expect(record.accepted).toBe(false);
  });
});