import type {
  CharacterIdentity
} from "../identity/CharacterIdentity";


import {
  IdentityCapability
} from "../identity/IdentityCapability";


import {
  IdentityStatus
} from "../identity/IdentityStatus";


export const CouncilCharacter:
CharacterIdentity = {

  id:
  "council-core",


  name:
  "Hội Đồng",


  symbol:
  "🏛",


  description:
  "Trung tâm phản biện chiến lược của MysticOS.",


  status:
  IdentityStatus.ACTIVE,


  role:
  "Strategic Review Council",


  capabilities:[

    IdentityCapability.ANALYSIS,

    IdentityCapability.REVIEW

  ],


  limitations:[

    "Không có quyền quản lý hệ thống.",

    "Không có quyền quyết định cuối cùng.",

    "Không có quyền thực thi.",

    "Không thay thế ý chí của Thánh Chủ."

  ],


  connectedModules:[

    "AnalysisEngine",

    "ReviewSystem",

    "EvaluationService"

  ]

};