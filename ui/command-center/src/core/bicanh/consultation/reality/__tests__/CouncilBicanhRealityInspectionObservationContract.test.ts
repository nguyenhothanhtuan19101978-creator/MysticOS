import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

const produceMock =
  vi.fn();

vi.mock(
  "../LiveBrowserRealityProofArtifactProducer",
  () => ({
    LiveBrowserRealityProofArtifactProducer:
      class {
        async produce() {
          return produceMock();
        }
      },
  }),
);

import {
  CouncilBicanhRealityInspectionInvocation,
} from "../CouncilBicanhRealityInspectionInvocation";

import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";

describe(
  "CouncilBicanhRealityInspectionInvocation � Reality observation contract",
  () => {
    beforeEach(() => {
      produceMock.mockReset();

      produceMock.mockResolvedValue({
        kind:
          "BROWSER_REALITY_PROOF_ARTIFACT",

        version:
          "1.0",

        proofId:
          "MCK-REALITY-OBSERVATION-CONTRACT-001",

        valid:
          true,

        source:
          "REAL_BROWSER_SCREENSHOT",

        url:
          "http://localhost:5173/",

        title:
          "command-center",

        capturedAt:
          "2026-09-16T00:00:00.000Z",

        content: {
          visibleText:
            "MysticOS",

          headings: [
            "MysticOS",
          ],

          counts: {
            headings: 1,
            interactive: 0,
            totalElements: 2,
          },
        },

        viewport: {
          width: 1280,
          height: 720,
        },

        realityState:
          "OBSERVED",

        confidence:
          "HIGH",

        signals: [
          "REAL_SCREENSHOT_PRESENT",
          "PNG_SIGNATURE_VALID",
          "REAL_VIEWPORT_VALID",
          "BROWSER_REALITY_REACHABLE",
        ],

        proof: {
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
        },
      });
    });

    it(
      "returns semantic ScreenRealityObservation entries for a valid browser inspection",
      async () => {
        const invocation =
          new CouncilBicanhRealityInspectionInvocation(
  {
    inspect: async () => produceMock(),
  },
);
        const response =
          await invocation.invoke({
            requester:
              "MCK-REALITY-OBSERVATION-CONTRACT-001",

            workId:
              "MCK-REALITY-OBSERVATION-CONTRACT-001",

            question:
              "Can Council inspect browser Reality?",

            securityContext:
  createTestSecurityContext(),
          });

        expect(response.available).toBe(true);
        expect(response.report).not.toBeNull();

        const observations =
          response.report?.observations ?? [];

        expect(observations.length).toBeGreaterThan(0);

        for (const observation of observations) {
          expect(observation.target).toEqual(
            expect.any(String),
          );

          expect(observation.visible).toBe(true);
          expect(observation.mounted).toBe(true);
          expect(observation.responsive).toBe(true);
          expect(observation.issues).toEqual([]);
        }
      },
    );
  },
);

