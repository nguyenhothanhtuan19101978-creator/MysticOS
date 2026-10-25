import type { TempleCommandSurface } from "./TempleCommandSurfaceContract";

export const templeCommandSurfaces: TempleCommandSurface[] = [
  {
    id: "runtime",
    label: "Runtime Core",
    target: "runtime",
    action: "OPEN",
  },

  {
    id: "intelligence",
    label: "Mystic Intelligence",
    target: "intelligence",
    action: "OPEN",
  },

  {
    id: "governance",
    label: "Constitution Governance",
    target: "governance",
    action: "OPEN",
  },
];
