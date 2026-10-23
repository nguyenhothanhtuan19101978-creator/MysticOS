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
} from "@testing-library/react";

import {
  BrowserEvidenceRuntimeSource,
} from "../../../evidence/runtime/BrowserEvidenceRuntimeSource";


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
  MysticOSSpatialCompositionRoot,
} from "../../../../../ui/mystic-space/layout/MysticOSSpatialCompositionRoot";


describe(
  "MCK-BI-CANH-CONSULTATION-014.2 — Council Reality Surface Observation",
  () => {

    it(
      "Council can observe the mounted MysticOS Reality surface",
      async () => {

        render(
          <MysticOSSpatialCompositionRoot />,
        );


        const realitySurface =
          document.querySelector(
            "[data-reality-3d-surface]",
          );


        expect(
          realitySurface,
        ).not.toBeNull();


        const runtime =
          new BrowserEvidenceRuntimeSource()
            .capture();


        expect(
          runtime.document.hasBody,
        ).toBe(true);


        expect(
          runtime.rendering,
        ).toBeDefined();


        expect(
          runtime.rendering.hasRenderableSurface,
        ).toBe(true);

      },
    );

  },
);
