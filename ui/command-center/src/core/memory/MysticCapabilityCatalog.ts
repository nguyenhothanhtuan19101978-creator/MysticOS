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

    type:
      "CAPABILITY",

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

    usedBy:
      [
        "Council Consultation",
        "Evidence Bundle",
      ],

    registeredAt:
      "SYSTEM",
  },


  {
    id:
      "bicanh-file-evidence",

    name:
      "Bí Cảnh File Evidence",

    domain:
      "BICANH",

    type:
      "CAPABILITY",

    description:
      "Retrieves grounded file evidence through the Bí Cảnh evidence boundary.",

    status:
      "ONLINE",

    syntax:
      "GET_FILE_EVIDENCE",

    executionPath:
      "src/core/bicanh/evidence/retrieval/",

    evidence:
      "MCK-BI-CANH-EVIDENCE-RETRIEVAL-008",

    usedBy:
      [
        "Evidence Bundle",
        "Evidence Finding",
        "Decision Context",
      ],

    registeredAt:
      "SYSTEM",
  },


  {
    id:
      "bicanh-evidence-manifest",

    name:
      "Bí Cảnh Evidence Manifest",

    domain:
      "BICANH",

    type:
      "CAPABILITY",

    description:
      "Exposes the evidence sources and capabilities available to Council.",

    status:
      "ONLINE",

    syntax:
      "GET_EVIDENCE_MANIFEST",

    executionPath:
      "src/core/bicanh/consultation/evidence/",

    evidence:
      "MCK-BI-CANH-CONSULTATION-013.4",

    usedBy:
      [
        "Reality Assessment",
        "Decision Context",
      ],

    registeredAt:
      "SYSTEM",
  },


  {
    id:
      "bicanh-dashboard-snapshot",

    name:
      "Bí Cảnh Live Dashboard Snapshot",

    domain:
      "BICANH",

    type:
      "CAPABILITY",

    description:
      "Reads the current live MysticOS dashboard as structured semantic evidence.",

    status:
      "ONLINE",

    syntax:
      "GET_DASHBOARD_SNAPSHOT",

    executionPath:
      "src/core/bicanh/consultation/evidence/",

    evidence:
      "MCK-BI-CANH-DASHBOARD-READ-005",

    usedBy:
      [
        "Council",
        "Evidence Decision Context",
      ],

    registeredAt:
      "SYSTEM",
  },


  {
    id:
      "bicanh-reality-assessment",

    name:
      "Bí Cảnh Reality Assessment",

    domain:
      "BICANH",

    type:
      "CAPABILITY",

    description:
      "Transforms Bí Cảnh evidence into a filtered Council Reality Assessment.",

    status:
      "ONLINE",

    syntax:
      "GET_BICANH_REALITY_ASSESSMENT",

    executionPath:
      "src/core/bicanh/consultation/evidence/",

    evidence:
      "MCK-BI-CANH-CONSULTATION-014.1",

    usedBy:
      [
        "Council Reality Assessment Surface",
        "Decision Context",
      ],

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

    type:
      "CAPABILITY",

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

    type:
      "CAPABILITY",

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

    type:
      "CAPABILITY",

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

    type:
      "SERVICE",

    description:
      "Indexes and exposes registered MysticOS functions, capabilities and execution paths.",

    status:
      "ONLINE",

    syntax:
      "MemoryDashboard",

    executionPath:
      "src/core/memory/",

    evidence:
      "CAPABILITY_REGISTRY",

    usedBy:
      [
        "Memory Dashboard",
      ],

    registeredAt:
      "SYSTEM",
  },

];