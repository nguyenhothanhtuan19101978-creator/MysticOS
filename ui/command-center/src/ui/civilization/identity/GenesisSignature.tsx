export interface GenesisSignatureProps {
  name: string;

  title?: string;
}

export function GenesisSignature({
  name,
  title = "Founder Genesis Mark",
}: GenesisSignatureProps) {
  return (
    <div className="genesis-signature">
      <div className="genesis-signature-name">{name}</div>

      <div className="genesis-signature-title">{title}</div>
    </div>
  );
}
