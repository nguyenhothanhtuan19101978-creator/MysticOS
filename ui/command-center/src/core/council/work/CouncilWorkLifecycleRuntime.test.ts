import {
  describe,
  expect,
  it,
} from "vitest";

import {
  CouncilWorkLifecycleRuntime,
} from "./CouncilWorkLifecycleRuntime";


describe(
  "CouncilWorkLifecycleRuntime",
  () => {

    it(
      "creates a Council Work in PENDING state",
      () => {

        const runtime =
          new CouncilWorkLifecycleRuntime();

        const lifecycle =
          runtime.create(
            "MCK-COUNCIL-LIFECYCLE-001",
          );

        expect(
          lifecycle.workId,
        ).toBe(
          "MCK-COUNCIL-LIFECYCLE-001",
        );

        expect(
          lifecycle.state,
        ).toBe(
          "PENDING",
        );

        expect(
          lifecycle.updatedAt,
        ).toEqual(
          expect.any(String),
        );

      },
    );


    it(
      "transitions PENDING to ACTIVE with START",
      () => {

        const runtime =
          new CouncilWorkLifecycleRuntime();

        runtime.create(
          "MCK-COUNCIL-LIFECYCLE-002",
        );

        const lifecycle =
          runtime.transition(
            "MCK-COUNCIL-LIFECYCLE-002",
            {
              type:
                "START",
            },
          );

        expect(
          lifecycle.state,
        ).toBe(
          "ACTIVE",
        );

      },
    );


    it(
      "transitions ACTIVE to WAITING_FOR_FOUNDER",
      () => {

        const runtime =
          new CouncilWorkLifecycleRuntime();

        runtime.create(
          "MCK-COUNCIL-LIFECYCLE-003",
        );

        runtime.transition(
          "MCK-COUNCIL-LIFECYCLE-003",
          {
            type:
              "START",
          },
        );

        const lifecycle =
          runtime.transition(
            "MCK-COUNCIL-LIFECYCLE-003",
            {
              type:
                "REQUEST_FOUNDER_ACTION",
            },
          );

        expect(
          lifecycle.state,
        ).toBe(
          "WAITING_FOR_FOUNDER",
        );

      },
    );


    it(
      "transitions ACTIVE to COMPLETED",
      () => {

        const runtime =
          new CouncilWorkLifecycleRuntime();

        runtime.create(
          "MCK-COUNCIL-LIFECYCLE-004",
        );

        runtime.transition(
          "MCK-COUNCIL-LIFECYCLE-004",
          {
            type:
              "START",
          },
        );

        const lifecycle =
          runtime.transition(
            "MCK-COUNCIL-LIFECYCLE-004",
            {
              type:
                "COMPLETE",
            },
          );

        expect(
          lifecycle.state,
        ).toBe(
          "COMPLETED",
        );

      },
    );


    it(
      "transitions WAITING_FOR_FOUNDER to COMPLETED",
      () => {

        const runtime =
          new CouncilWorkLifecycleRuntime();

        runtime.create(
          "MCK-COUNCIL-LIFECYCLE-005",
        );

        runtime.transition(
          "MCK-COUNCIL-LIFECYCLE-005",
          {
            type:
              "START",
          },
        );

        runtime.transition(
          "MCK-COUNCIL-LIFECYCLE-005",
          {
            type:
              "REQUEST_FOUNDER_ACTION",
          },
        );

        const lifecycle =
          runtime.transition(
            "MCK-COUNCIL-LIFECYCLE-005",
            {
              type:
                "COMPLETE",
            },
          );

        expect(
          lifecycle.state,
        ).toBe(
          "COMPLETED",
        );

      },
    );


    it(
      "transitions ACTIVE to BLOCKED and records the reason",
      () => {

        const runtime =
          new CouncilWorkLifecycleRuntime();

        runtime.create(
          "MCK-COUNCIL-LIFECYCLE-006",
        );

        runtime.transition(
          "MCK-COUNCIL-LIFECYCLE-006",
          {
            type:
              "START",
          },
        );

        const lifecycle =
          runtime.transition(
            "MCK-COUNCIL-LIFECYCLE-006",
            {
              type:
                "BLOCK",

              reason:
                "Evidence acquisition failed",
            },
          );

        expect(
          lifecycle.state,
        ).toBe(
          "BLOCKED",
        );

        expect(
          lifecycle.blockedReason,
        ).toBe(
          "Evidence acquisition failed",
        );

      },
    );


    it(
      "transitions BLOCKED to ACTIVE with REOPEN",
      () => {

        const runtime =
          new CouncilWorkLifecycleRuntime();

        runtime.create(
          "MCK-COUNCIL-LIFECYCLE-007",
        );

        runtime.transition(
          "MCK-COUNCIL-LIFECYCLE-007",
          {
            type:
              "START",
          },
        );

        runtime.transition(
          "MCK-COUNCIL-LIFECYCLE-007",
          {
            type:
              "BLOCK",

            reason:
              "Temporary failure",
          },
        );

        const lifecycle =
          runtime.transition(
            "MCK-COUNCIL-LIFECYCLE-007",
            {
              type:
                "REOPEN",
            },
          );

        expect(
          lifecycle.state,
        ).toBe(
          "ACTIVE",
        );

      },
    );


    it(
      "rejects duplicate lifecycle creation",
      () => {

        const runtime =
          new CouncilWorkLifecycleRuntime();

        runtime.create(
          "MCK-COUNCIL-LIFECYCLE-008",
        );

        expect(
          () =>
            runtime.create(
              "MCK-COUNCIL-LIFECYCLE-008",
            ),
        ).toThrow(
          "CouncilWork lifecycle already exists",
        );

      },
    );


    it(
      "rejects transitions for an unknown work",
      () => {

        const runtime =
          new CouncilWorkLifecycleRuntime();

        expect(
          () =>
            runtime.transition(
              "MCK-COUNCIL-LIFECYCLE-009",
              {
                type:
                  "START",
              },
            ),
        ).toThrow(
          "CouncilWork lifecycle not found",
        );

      },
    );


    it(
      "rejects invalid lifecycle transitions",
      () => {

        const runtime =
          new CouncilWorkLifecycleRuntime();

        runtime.create(
          "MCK-COUNCIL-LIFECYCLE-010",
        );

        expect(
          () =>
            runtime.transition(
              "MCK-COUNCIL-LIFECYCLE-010",
              {
                type:
                  "COMPLETE",
              },
            ),
        ).toThrow(
          "Invalid CouncilWork transition",
        );

      },
    );


    it(
      "rejects transitions after completion",
      () => {

        const runtime =
          new CouncilWorkLifecycleRuntime();

        runtime.create(
          "MCK-COUNCIL-LIFECYCLE-011",
        );

        runtime.transition(
          "MCK-COUNCIL-LIFECYCLE-011",
          {
            type:
              "START",
          },
        );

        runtime.transition(
          "MCK-COUNCIL-LIFECYCLE-011",
          {
            type:
              "COMPLETE",
          },
        );

        expect(
          () =>
            runtime.transition(
              "MCK-COUNCIL-LIFECYCLE-011",
              {
                type:
                  "START",
              },
            ),
        ).toThrow(
          "Invalid CouncilWork transition",
        );

      },
    );

  },
  
);