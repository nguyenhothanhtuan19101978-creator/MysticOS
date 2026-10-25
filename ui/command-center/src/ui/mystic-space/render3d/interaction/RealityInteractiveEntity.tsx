interface Props {
  id: string;

  children: any;

  onSelect?: () => void;
}

export function RealityInteractiveEntity({
  id,

  children,

  onSelect,
}: Props) {
  return (
    <group
      userData={{
        entityId: id,
      }}

      onClick={() => {
        onSelect?.();
      }}
    >
      {children}
    </group>
  );
}
