import type {
  CharacterIdentity
} from "../identity/CharacterIdentity";


import {
  IdentityCapability
} from "../identity/IdentityCapability";


import {
  IdentityStatus
} from "../identity/IdentityStatus";


export const GuardianCharacter:
CharacterIdentity = {

  id:
  "guardian-core",


  name:
  "Người Bảo Vệ",


  symbol:
  "👼",


  description:
  "Thiên thần bảo hộ của MysticOS, giám sát an toàn và cảnh báo sớm cho Thánh Chủ.",


  status:
  IdentityStatus.ACTIVE,


  role:
  "System Guardian",


  capabilities:[

    IdentityCapability.MONITORING,

    IdentityCapability.RISK_DETECTION,

    IdentityCapability.SECURITY,

    IdentityCapability.ANALYSIS

  ],


  limitations:[

    "Không có quyền quản lý hệ thống.",

    "Không tự ý thay đổi cấu trúc.",

    "Không đưa ra quyết định thay Thánh Chủ.",

    "Chỉ cảnh báo và đề xuất bảo vệ."

  ],


  connectedModules:[

    "HealthMonitor",

    "RuntimeHealthMonitor",

    "RiskDetection",

    "Security",

    "Audit"

  ]

};