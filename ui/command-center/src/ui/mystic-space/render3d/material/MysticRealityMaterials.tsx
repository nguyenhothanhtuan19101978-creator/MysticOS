export function MysticTempleMaterial() {
  return (
    <meshStandardMaterial
      roughness={0.75}

      metalness={0.15}
    />
  );
}

export function MysticEnergyMaterial() {
  return (
    <meshStandardMaterial
      emissive="#6f6cff"

      emissiveIntensity={2}

      roughness={0.25}

      metalness={0.5}
    />
  );
}
