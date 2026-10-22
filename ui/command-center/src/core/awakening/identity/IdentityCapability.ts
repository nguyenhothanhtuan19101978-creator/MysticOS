export const IdentityCapability = {
  REASONING: "reasoning",

  PLANNING: "planning",

  MEMORY: "memory",

  LEARNING: "learning",

  MONITORING: "monitoring",

  RISK_DETECTION: "risk_detection",

  SECURITY: "security",

  ANALYSIS: "analysis",

  REVIEW: "review",

  EXECUTION: "execution",
} as const;

export type IdentityCapability =
  (typeof IdentityCapability)[keyof typeof IdentityCapability];
