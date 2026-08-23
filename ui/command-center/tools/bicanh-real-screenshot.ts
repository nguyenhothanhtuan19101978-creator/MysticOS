import { mkdir, writeFile } from "node:fs/promises";
import { PlaywrightBrowserScreenshotProvider } from "../src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider";

const provider = new PlaywrightBrowserScreenshotProvider({
  cdpEndpoint: "http://127.0.0.1:9222",
  pageIndex: 0,
});

await provider.connect();

try {
  const evidence = await provider.capture();

  const base64 = evidence.imageData.replace(
    /^data:image\/png;base64,/,
    "",
  );

  await mkdir("evidence", { recursive: true });

  await writeFile(
    "evidence/MCK-BI-CANH-EVIDENCE-004.1-R-browser.png",
    Buffer.from(base64, "base64"),
  );

  await writeFile(
    "evidence/MCK-BI-CANH-EVIDENCE-004.1-R-browser.json",
    JSON.stringify(evidence, null, 2),
    "utf8",
  );

  console.log("REAL BROWSER CAPTURE ACCEPTED");
  console.log(`URL: ${evidence.url}`);
  console.log(`TITLE: ${evidence.title}`);
  console.log(
    `VIEWPORT: ${evidence.viewport.width}x${evidence.viewport.height}`,
  );
  console.log(`CAPTURED_AT: ${evidence.capturedAt}`);
  console.log(
    "IMAGE: evidence/MCK-BI-CANH-EVIDENCE-004.1-R-browser.png",
  );
} finally {
  await provider.disconnect();
}