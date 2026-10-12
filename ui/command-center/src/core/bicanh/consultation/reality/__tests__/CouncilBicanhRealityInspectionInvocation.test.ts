import { createServer, type Server } from "node:http";

import {
  afterEach,
  describe,
  expect,
  it,
} from "vitest";

import {
  CouncilBicanhRealityInspectionInvocation,
} from "../CouncilBicanhRealityInspectionInvocation";

import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";

import {
  LiveBrowserRealityProofArtifactProducer,
} from "../../../evidence/artifact/BrowserRealityProofArtifactProducer";

import type {
  CouncilRealityInspectionProvider,
} from "../CouncilRealityInspectionProvider";

let server: Server | undefined;

async function startEvidenceServer(): Promise<string> {
  server = createServer((_request, response) => {
    response.writeHead(200, {
      "content-type":
        "text/html; charset=utf-8",
    });

    response.end(
      "<!doctype html><html><head>" +
      "<title>Council Real Browser Evidence</title>" +
      "</head><body><main>" +
      "<h1>COUNCIL_REAL_BROWSER_EVIDENCE_001</h1>" +
      "<p>Authoritative browser reality evidence.</p>" +
      "</main></body></html>",
    );
  });

  await new Promise<void>(
    (resolve, reject) => {
      server!.once("error", reject);

      server!.listen(
        0,
        "127.0.0.1",
        () => resolve(),
      );
    },
  );

  const address =
    server.address();

  if (
    !address ||
    typeof address === "string"
  ) {
    throw new Error(
      "REAL_BROWSER_TEST_SERVER_ADDRESS_UNAVAILABLE",
    );
  }

  return `http://127.0.0.1:${address.port}/`;
}

afterEach(async () => {
  if (!server) {
    return;
  }

  await new Promise<void>(
    (resolve, reject) => {
      server!.close((error) => {
        server = undefined;

        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    },
  );
});

describe(
  "CouncilBicanhRealityInspectionInvocation",
  () => {
    it(
      "acquires real browser evidence instead of synthetic reality inspection",
      async () => {
        const targetUrl =
          await startEvidenceServer();

        const producer =
          new LiveBrowserRealityProofArtifactProducer({
            targetUrl,
            allowedTargetHosts: ["127.0.0.1"],
          });

        const provider:
          CouncilRealityInspectionProvider = {
            inspect: async () =>
              await producer.produce(),
          };

        const invocation =
          new CouncilBicanhRealityInspectionInvocation(
            provider,
          );

        const response =
          await invocation.invoke({
            requester:
              "COUNCIL-REAL-BROWSER-TEST",

            workId:
              "MCK-REAL-BROWSER-COUNCIL-001",

            question:
              "What is present in the current browser reality?",

            securityContext:
              createTestSecurityContext(),
          });

        expect(
          response.available,
        ).toBe(true);

        expect(
          response.report,
        ).not.toBeNull();

        const report =
          response.report!;

        expect(
          report.status,
        ).toBe("PASS");

        expect(
          JSON.stringify(
            report.observations,
          ),
        ).toContain(
          "COUNCIL_REAL_BROWSER_EVIDENCE_001",
        );

        expect(
          JSON.stringify(
            report.observations,
          ),
        ).not.toContain(
          "MysticOSRoot",
        );
      },
      15000,
    );
  },
);