import type {
  MysticCapabilityRecord,
} from "./MysticCapabilityRegistryContract";


export const MysticCapabilityCatalog:
readonly MysticCapabilityRecord[] =
[

  {
    id:
      "bicanh-evidence",

    name:
      "Bí Cảnh Evidence Capture",

    domain:
      "BICANH",

    description:
      "Captures runtime content, runtime state and evidence bundles for MysticOS inspection.",

    status:
      "ONLINE",

    syntax:
      "GET_CONTENT | GET_RUNTIME | GET_EVIDENCE_BUNDLE",

    executionPath:
      "src/core/bicanh/",

    evidence:
      "GET_CONTENT | GET_RUNTIME | GET_EVIDENCE_BUNDLE",

    registeredAt:
      "SYSTEM",
  },


  {
    id:
      "council-consultation",

    name:
      "Council Consultation Channel",

    domain:
      "COUNCIL",

    description:
      "Provides the communication and consultation surface used by the Council.",

    status:
      "ONLINE",

    syntax:
      "CONSULTATION_CHANNEL",

    executionPath:
      "src/core/council/",

    evidence:
      "CONSULTATION_CHANNEL",

    registeredAt:
      "SYSTEM",
  },


  {
    id:
      "founder-domain",

    name:
      "Founder Domain",

    domain:
      "FOUNDER",

    description:
      "Founder command, decision, action, execution, command-binding, feedback and adaptation layers.",

    status:
      "AVAILABLE",

    syntax:
      "FOUNDER COMMAND → DECISION → ACTION → EXECUTION → ADAPTATION",

    executionPath:
      "src/core/founder/",

    evidence:
      "COMMAND | DECISION | ACTION | EXECUTION | ADAPTATION",

    registeredAt:
      "SYSTEM",
  },


  {
    id:
      "founder-intelligence-adaptation",

    name:
      "Founder Intelligence Adaptation",

    domain:
      "FOUNDER",

    description:
      "Provides the Founder Intelligence adaptation layer for continuity and strategic reflection.",

    status:
      "AVAILABLE",

    syntax:
      "FounderAdaptationRuntime",

    executionPath:
      "src/core/founder/adaptation/",

    evidence:
      "MCK-FOUNDER-DOMAIN-003.1.28",

    registeredAt:
      "SYSTEM",
  },


  {
    id:
      "system-memory",

    name:
      "System Memory",

    domain:
      "MEMORY",

    description:
      "Indexes and exposes registered MysticOS functions through Function, Syntax and Execution Path.",

    status:
      "ONLINE",

    syntax:
      "MemoryDashboard",

    executionPath:
      "src/ui/command-center/memory/MemoryDashboard.tsx",

    evidence:
      "CAPABILITY_REGISTRY",

    registeredAt:
      "SYSTEM",
  },

];