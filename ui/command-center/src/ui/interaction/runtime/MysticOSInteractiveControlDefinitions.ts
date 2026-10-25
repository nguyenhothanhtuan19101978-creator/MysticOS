/**
 * MCK-UI-INTERACTION-006.1
 *
 * Canonical MysticOS interactive controls.
 */

import type { MysticOSInteractiveControlDefinition } from "../contracts/MysticOSInteractiveControlContract";

export const MYSTICOS_INTERACTIVE_CONTROLS: readonly MysticOSInteractiveControlDefinition[] =
  [
    {
      id: "temple",
      label: "Temple",
      kind: "navigation",
      action: "select",
      enabled: true,
      description: "MysticOS Temple interaction surface.",
    },

    {
      id: "founder",
      label: "Founder",
      kind: "command",
      action: "command",
      enabled: true,
      description: "Founder command interaction surface.",
    },

    {
      id: "reality",
      label: "Reality",
      kind: "observation",
      action: "observe",
      enabled: true,
      description: "MysticOS reality observation surface.",
    },

    {
      id: "intelligence",
      label: "Intelligence",
      kind: "system",
      action: "observe",
      enabled: true,
      description: "MysticOS intelligence interaction surface.",
    },

    {
      id: "governance",
      label: "Governance",
      kind: "system",
      action: "command",
      enabled: true,
      description: "MysticOS governance interaction surface.",
    },
  ];
