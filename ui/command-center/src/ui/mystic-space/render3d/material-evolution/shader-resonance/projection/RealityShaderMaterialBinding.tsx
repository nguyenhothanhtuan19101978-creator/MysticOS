import { RealityShaderResonanceRuntime } from "../runtime/RealityShaderResonanceRuntime";

interface Props {
  energyIntensity?: number;

  memoryResonance?: number;

  evolutionLevel?: number;
}

export function RealityShaderMaterialBinding({
  energyIntensity = 0.8,

  memoryResonance = 0.5,

  evolutionLevel = 1,
}: Props) {
  const resonance = new RealityShaderResonanceRuntime().bind(
    energyIntensity,
    memoryResonance,
    evolutionLevel,
  );

  return (
    <meshStandardMaterial
      emissiveIntensity={resonance.emissiveIntensity}

      metalness={resonance.metalness}

      roughness={resonance.roughness}
    />
  );
}
