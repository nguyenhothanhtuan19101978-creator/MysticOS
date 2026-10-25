interface Props {
  children: any;
}

export function RealityHoverSurface({ children }: Props) {
  return (
    <group
      onPointerOver={(event) => {
        event.stopPropagation();
      }}
    >
      {children}
    </group>
  );
}
