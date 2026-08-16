/**
 * MCK-UI-INTERACTION-006.1
 *
 * MysticOS Interactive Control Surface
 */

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  MysticOSInteractionController,
} from "../runtime/MysticOSInteractionController";

import {
  MYSTICOS_INTERACTIVE_CONTROLS,
} from "../runtime/MysticOSInteractiveControlDefinitions";

import type {
  MysticOSInteractionEvent,
  MysticOSInteractionSelectionState,
} from "../contracts/MysticOSInteractiveControlContract";

export interface MysticOSInteractiveControlSurfaceProps {

  readonly controller?:
    MysticOSInteractionController;

  readonly onInteraction?:
    (event: MysticOSInteractionEvent) => void;
}

export function MysticOSInteractiveControlSurface(
  props: MysticOSInteractiveControlSurfaceProps,
) {

  const controller = useMemo(
    () =>
      props.controller ??
      new MysticOSInteractionController(),
    [props.controller],
  );

  const [state, setState] =
    useState<MysticOSInteractionSelectionState>(
      controller.getState(),
    );

  useEffect(() => {

    const unsubscribe =
      controller.subscribe(
        (event) => {

          setState(
            controller.getState(),
          );

          props.onInteraction?.(
            event,
          );
        },
      );

    return unsubscribe;

  }, [controller, props.onInteraction]);

  return (
    <section
      data-mystic-ui="interactive-control-surface"
      aria-label="MysticOS Interactive Control Surface"
    >

      <div
        data-mystic-ui="interactive-control-list"
      >

        {MYSTICOS_INTERACTIVE_CONTROLS.map(
          (control) => {

            const selected =
              state.selectedControlId ===
              control.id;

            const focused =
              state.focusedControlId ===
              control.id;

            const hovered =
              state.hoveredControlId ===
              control.id;

            const phase =
              selected
                ? "selected"
                : focused
                  ? "focus"
                  : hovered
                    ? "hover"
                    : "idle";

            return (
              <button
                key={control.id}
                type="button"
                disabled={!control.enabled}
                data-control-id={control.id}
                data-control-kind={control.kind}
                data-interaction-phase={phase}
                aria-pressed={selected}
                aria-label={control.label}
                title={control.description}
                onMouseEnter={() =>
                  controller.hover(
                    control.id,
                  )
                }
                onMouseLeave={() =>
                  controller.clearHover()
                }
                onFocus={() =>
                  controller.focus(
                    control.id,
                  )
                }
                onBlur={() =>
                  controller.clearFocus()
                }
                onClick={() =>
                  controller.activate(
                    control.id,
                  )
                }
              >
                {control.label}
              </button>
            );
          },
        )}

      </div>

    </section>
  );
}

export default MysticOSInteractiveControlSurface;
