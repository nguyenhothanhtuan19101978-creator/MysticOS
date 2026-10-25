import type { TempleInteractionGovernanceDecision } from "./TempleInteractionGovernanceGuardContract";

class TempleInteractionGovernanceGuard {
  check(surfaceId: string): TempleInteractionGovernanceDecision {
    switch (surfaceId) {
      case "founder":
        return {
          surfaceId,

          permission: "ALLOW",

          reason: "Founder priority surface protected",
        };

      case "temple":
        return {
          surfaceId,

          permission: "ALLOW",

          reason: "Temple interaction permitted",
        };

      case "intelligence":
        return {
          surfaceId,

          permission: "LIMIT",

          reason: "Intelligence requires boundary control",
        };

      case "command":
        return {
          surfaceId,

          permission: "LIMIT",

          reason: "Command requires explicit authorization",
        };

      default:
        return {
          surfaceId,

          permission: "DENY",

          reason: "Unknown surface blocked",
        };
    }
  }
}

export const templeInteractionGovernanceGuard =
  new TempleInteractionGovernanceGuard();
