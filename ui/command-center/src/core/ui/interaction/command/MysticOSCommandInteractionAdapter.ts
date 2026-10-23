import type { MysticOSUserCommand } from "./MysticOSUserCommandContract";
import type {
  MysticOSInteractionEvent,
  MysticOSInteractionTarget,
} from "../MysticOSInteractionContract";

const validTargets = [
  "TEMPLE",
  "FOUNDER",
  "RUNTIME",
  "INTELLIGENCE",
  "GOVERNANCE",
  "EVOLUTION",
  "STRATEGIC_PLANNING",
] as const satisfies readonly MysticOSInteractionTarget[];

function mapTarget(target: string): MysticOSInteractionTarget {
  return validTargets.find((value) => value === target) ?? "RUNTIME";
}

export function mapCommandToInteraction(
  command: MysticOSUserCommand,
): MysticOSInteractionEvent {
  return {
    id: command.id,
    action: command.type === "OPEN" ? "OPEN_SURFACE" : "FOCUS_SURFACE",
    target: mapTarget(command.target),
    source: command.source,
    timestamp: command.timestamp,
    payload: command.payload,
  };
}