import type { RealityConsciousCommandContract } from "../contracts/RealityConsciousCommandContract";

interface Props {
  command: RealityConsciousCommandContract;
}

export function RealityConsciousCommandSurface({ command }: Props) {
  return (
    <group
      data-conscious-command="true"

      data-command-id={command.commandId}

      data-command-type={command.commandType}

      data-target={command.target}

      data-command-intensity={command.intensity}
    >
      <mesh>
        <sphereGeometry args={[0.3 + command.intensity, 32, 32]} />

        <meshStandardMaterial wireframe />
      </mesh>
    </group>
  );
}
