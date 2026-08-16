/**
 * MCK-UI-INTERACTION-006.1
 *
 * MysticOS Interaction Controller
 *
 * Responsibilities:
 *   - selection state
 *   - focus state
 *   - hover state
 *   - action dispatch
 *
 * It intentionally does NOT mutate:
 *   - world state
 *   - civilization state
 *   - governance state
 *   - intelligence state
 *   - runtime state
 *
 * It only emits interaction events.
 */

import type {
  MysticOSInteractionControlId,
  MysticOSInteractionEvent,
  MysticOSInteractionPhase,
  MysticOSInteractionSelectionState,
} from "../contracts/MysticOSInteractiveControlContract";

export type MysticOSInteractionListener =
  (event: MysticOSInteractionEvent) => void;

export class MysticOSInteractionController {

  private state: MysticOSInteractionSelectionState = {
    selectedControlId: null,
    focusedControlId: null,
    hoveredControlId: null,
  };

  private listeners = new Set<MysticOSInteractionListener>();

  public getState(): MysticOSInteractionSelectionState {
    return {
      ...this.state,
    };
  }

  public subscribe(
    listener: MysticOSInteractionListener,
  ): () => void {

    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  }

  public hover(
    controlId: MysticOSInteractionControlId,
  ): void {

    this.state = {
      ...this.state,
      hoveredControlId: controlId,
    };

    this.emit(
      controlId,
      "observe",
      "hover",
    );
  }

  public focus(
    controlId: MysticOSInteractionControlId,
  ): void {

    this.state = {
      ...this.state,
      focusedControlId: controlId,
    };

    this.emit(
      controlId,
      "focus",
      "focus",
    );
  }

  public select(
    controlId: MysticOSInteractionControlId,
  ): void {

    this.state = {
      ...this.state,
      selectedControlId: controlId,
    };

    this.emit(
      controlId,
      "select",
      "selected",
    );
  }

  public activate(
    controlId: MysticOSInteractionControlId,
  ): void {

    this.state = {
      ...this.state,
      selectedControlId: controlId,
    };

    this.emit(
      controlId,
      "activate",
      "pressed",
    );
  }

  public clearHover(): void {

    this.state = {
      ...this.state,
      hoveredControlId: null,
    };
  }

  public clearFocus(): void {

    this.state = {
      ...this.state,
      focusedControlId: null,
    };
  }

  public clearSelection(): void {

    this.state = {
      ...this.state,
      selectedControlId: null,
    };
  }

  private emit(
    controlId: MysticOSInteractionControlId,
    action: MysticOSInteractionEvent["action"],
    phase: MysticOSInteractionPhase,
  ): void {

    const event: MysticOSInteractionEvent = {
      controlId,
      action,
      phase,
      timestamp: Date.now(),
    };

    for (const listener of this.listeners) {
      listener(event);
    }
  }
}
