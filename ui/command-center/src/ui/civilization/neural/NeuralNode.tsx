export interface NeuralNodeProps {
  label: string;

  type: string;
}

export function NeuralNode({ label, type }: NeuralNodeProps) {
  return (
    <div
      data-testid="neural-node"

      data-type={type}
    >
      âœ¦ {label}
    </div>
  );
}
