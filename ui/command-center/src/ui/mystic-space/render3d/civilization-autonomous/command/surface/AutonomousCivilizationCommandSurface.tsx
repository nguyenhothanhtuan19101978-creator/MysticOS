import type { AutonomousCivilizationCommandContract } from "../contracts/AutonomousCivilizationCommandContract";

interface Props {
  command: AutonomousCivilizationCommandContract;
}

export function AutonomousCivilizationCommandSurface({ command }: Props) {
  return (
    <section
      data-autonomous-civilization-command="true"

      data-connected={command.commandAuthority}

      data-runtime={command.runtimeState}

      data-action={command.worldAction}
    >
      <h3>Autonomous Civilization Command</h3>

      <div>
        Directive:
        {command.activeDirective}
      </div>

      <div>
        Action:
        {command.worldAction}
      </div>
    </section>
  );
}
