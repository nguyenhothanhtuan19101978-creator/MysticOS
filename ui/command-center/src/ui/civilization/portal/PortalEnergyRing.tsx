export interface PortalEnergyProps {
  energy: number;
}

export function PortalEnergyRing({ energy }: PortalEnergyProps) {
  return (
    <div
      data-testid="portal-energy-ring"

      className="portal-energy-ring"

      data-energy={energy}
    >
      â—Œ
    </div>
  );
}
