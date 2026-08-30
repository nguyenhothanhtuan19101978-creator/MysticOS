import {
  describe,
  expect,
  it,
  vi,
} from "vitest";

import type {
  ReactNode,
} from "react";

import {
  render,
  waitFor,
} from "@testing-library/react";

vi.mock(
  "../../../../../ui/mystic-space/render3d/components/MysticReality3DRenderer",
  () => ({
    MysticReality3DRenderer: ({
      children,
    }: {
      children: ReactNode;
    }) => (
      <div
        data-reality-3d-surface="true"
      >
        {children}
      </div>
    ),
  }),
);


vi.mock(
  "../../../../../ui/mystic-space/render3d/scene/MysticLivingReality3DScene",
  () => ({
    MysticLivingReality3DScene: () => (
      <div
        data-mystic-reality-surface="true"
      />
    ),
  }),
);


import {
  queryBus,
} from "../../../../communication";


import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";


import {
  MysticOSSpatialCompositionRoot,
} from "../../../../../ui/mystic-space/layout/MysticOSSpatialCompositionRoot";


import type {
  CouncilBicanhEvidenceDecisionContext,
} from "../CouncilBicanhEvidenceDecisionContextContract";


describe(
  "MCK-BI-CANH-CONSULTATION-014.3 — Council Evidence Decision Context",
  () => {

    it(
      "creates decision context from live Bí Cảnh Evidence",
      async () => {

        render(
          <MysticOSSpatialCompositionRoot />,
        );

        await waitFor(() => {
  expect(
    document.querySelector(
      "[data-command-surface]",
    ),
  )
    .not
    .toBeNull();
});


        const realitySurface =
          document.querySelector(
            "[data-reality-3d-surface]",
          );


        expect(
          realitySurface,
        )
          .not
          .toBeNull();


        const mysticRealitySurface =
          document.querySelector(
            "[data-mystic-reality-surface]",
          );


        expect(
          mysticRealitySurface,
        )
          .not
          .toBeNull();


        await bootCommunication();


        const context =
          await queryBus.executeAsync<
            CouncilBicanhEvidenceDecisionContext
          >({

            name:
              "GET_BICANH_EVIDENCE_DECISION_CONTEXT",

            payload: {

              requester:
                "COUNCIL",

              checkpoint:
                "MCK-BI-CANH-CONSULTATION-014.3",

              question:
                "Dashboard hiện tại có trạng thái gì?",

              resource:
                "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

            },

          });


        expect(
          context,
        )
          .not
          .toBeNull();


        expect(
          context?.kind,
        )
          .toBe(
            "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",
          );


        expect(
          context?.checkpoint,
        )
          .toBe(
            "MCK-BI-CANH-CONSULTATION-014.3",
          );


        expect(
          context?.assessment,
        )
          .toBe(
            "OBSERVED",
          );


        expect(
          context?.severity,
        )
          .toBe(
            "INFO",
          );


        expect(
          context?.decisionReady,
        )
          .toBe(
            true,
          );


        expect(
          context?.dashboardSnapshot,
        )
          .not
          .toBeNull();


        expect(
          context?.dashboardSnapshot?.source,
        )
          .toBeDefined();


        expect(
          context?.dashboardSnapshot?.source.url,
        )
          .toBe(
            window.location.href,
          );


        expect(
          context?.fileEvidenceContent,
        )
          .toContain(
            "COUNCIL_EVIDENCE_SENTINEL_001",
          );


        expect(
          context?.createdAt,
        )
          .toBeTruthy();

      },
    );

  },
);
