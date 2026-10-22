// src/components/intelligence/action/ActionTimeline.tsx

import { useState } from "react";

import { ActionCard } from "./ActionCard";

import type { AutonomousAction } from "./ActionCard";

const INITIAL_ACTION_TIMESTAMP = Date.now();

export function ActionTimeline() {
  const [actions] = useState<AutonomousAction[]>([
    {
      id: "action-001",
      action: "Optimize Runtime",
      target: "Kernel Memory Layer",
      result: "Performance improved",
      status: "completed",
      timestamp: INITIAL_ACTION_TIMESTAMP,
    },
  ]);

  return (
    <section>
      <h2>⚙️ Autonomous Actions</h2>

      {actions.map((action) => (
        <ActionCard key={action.id} action={action} />
      ))}
    </section>
  );
}
