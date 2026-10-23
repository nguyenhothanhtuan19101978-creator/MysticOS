/**
 * MCK-UI-INTERACTION-006.1
 *
 * MysticOS Interaction Controller Tests
 */

import {
  describe,
  expect,
  it,
} from "vitest";

import {
  MysticOSInteractionController,
} from "../runtime/MysticOSInteractionController";

describe(
  "MysticOSInteractionController",
  () => {

    it(
      "starts with an empty interaction state",
      () => {

        const controller =
          new MysticOSInteractionController();

        expect(
          controller.getState(),
        ).toEqual({
          selectedControlId: null,
          focusedControlId: null,
          hoveredControlId: null,
        });
      },
    );

    it(
      "tracks hover state",
      () => {

        const controller =
          new MysticOSInteractionController();

        controller.hover(
          "temple",
        );

        expect(
          controller.getState().hoveredControlId,
        ).toBe("temple");
      },
    );

    it(
      "tracks focus state",
      () => {

        const controller =
          new MysticOSInteractionController();

        controller.focus(
          "founder",
        );

        expect(
          controller.getState().focusedControlId,
        ).toBe("founder");
      },
    );

    it(
      "tracks selection state",
      () => {

        const controller =
          new MysticOSInteractionController();

        controller.select(
          "reality",
        );

        expect(
          controller.getState().selectedControlId,
        ).toBe("reality");
      },
    );

    it(
      "emits interaction events",
      () => {

        const controller =
          new MysticOSInteractionController();

        const events: unknown[] = [];

        controller.subscribe(
          (event) => {
            events.push(event);
          },
        );

        controller.activate(
          "intelligence",
        );

        expect(
          events.length,
        ).toBe(1);

        expect(
          events[0],
        ).toMatchObject({
          controlId: "intelligence",
          action: "activate",
          phase: "pressed",
        });
      },
    );

    it(
      "does not mutate runtime state directly",
      () => {

        const controller =
          new MysticOSInteractionController();

        controller.activate(
          "governance",
        );

        const state =
          controller.getState();

        expect(
          state.selectedControlId,
        ).toBe("governance");

        expect(
          Object.keys(state),
        ).toEqual([
          "selectedControlId",
          "focusedControlId",
          "hoveredControlId",
        ]);
      },
    );

  },
);
