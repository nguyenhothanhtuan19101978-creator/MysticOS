/**
 * MCK-UI-INTERACTION-006.1
 *
 * MysticOS Interactive Control Contract
 *
 * Constitution-first rule:
 *
 * The UI emits interaction intent.
 * The UI does not directly mutate runtime/world state.
 */

export type MysticOSInteractionControlId =
  | "temple"
  | "founder"
  | "reality"
  | "intelligence"
  | "governance";

export type MysticOSInteractionControlKind =
  | "navigation"
  | "command"
  | "observation"
  | "system";

export type MysticOSInteractionPhase =
  | "idle"
  | "hover"
  | "focus"
  | "pressed"
  | "selected"
  | "disabled";

export type MysticOSInteractionAction =
  | "select"
  | "focus"
  | "activate"
  | "observe"
  | "command";

export interface MysticOSInteractiveControlDefinition {
  readonly id: MysticOSInteractionControlId;
  readonly label: string;
  readonly kind: MysticOSInteractionControlKind;
  readonly action: MysticOSInteractionAction;
  readonly enabled: boolean;
  readonly description?: string;
}

export interface MysticOSInteractionEvent {
  readonly controlId: MysticOSInteractionControlId;
  readonly action: MysticOSInteractionAction;
  readonly phase: MysticOSInteractionPhase;
  readonly timestamp: number;
}

export interface MysticOSInteractionSelectionState {
  readonly selectedControlId:
    | MysticOSInteractionControlId
    | null;

  readonly focusedControlId:
    | MysticOSInteractionControlId
    | null;

  readonly hoveredControlId:
    | MysticOSInteractionControlId
    | null;
}

export interface MysticOSInteractiveControlSurfaceContract {

  readonly controls:
    readonly MysticOSInteractiveControlDefinition[];

  readonly state:
    MysticOSInteractionSelectionState;

  readonly dispatch:
    (event: MysticOSInteractionEvent) => void;
}
