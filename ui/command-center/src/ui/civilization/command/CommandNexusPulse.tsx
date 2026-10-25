import type { CommandNexusState } from "./CommandNexusState";

interface Props {
  state: CommandNexusState;
}

export function CommandNexusPulse({ state }: Props) {
  return (
    <div className="command-nexus-pulse" data-mode={state.mode}>
      <div>✦</div>

      <div>COMMAND NEXUS</div>

      <div>{state.mode}</div>
    </div>
  );
}
