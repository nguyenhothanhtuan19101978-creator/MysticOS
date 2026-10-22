export const IdentityStatus = {
  DORMANT: "dormant",

  AWAKENING: "awakening",

  ACTIVE: "active",

  SUSPENDED: "suspended",

  ARCHIVED: "archived",
} as const;

export type IdentityStatus =
  (typeof IdentityStatus)[keyof typeof IdentityStatus];
