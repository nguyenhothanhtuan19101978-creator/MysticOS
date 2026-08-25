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
 "Provides evidence capture, runtime observation and evidence bundles.",

 status:
 "ONLINE",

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
 "Council communication and evidence consultation gateway.",

 status:
 "ONLINE",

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
 "Founder command, decision, execution and adaptation layers.",

 status:
 "AVAILABLE",

 evidence:
 "COMMAND | DECISION | ACTION | EXECUTION | ADAPTATION",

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
 "Capability indexing and memory visualization layer.",

 status:
 "INITIALIZING",

 evidence:
 "CAPABILITY_REGISTRY",

 registeredAt:
 "SYSTEM",
},

];