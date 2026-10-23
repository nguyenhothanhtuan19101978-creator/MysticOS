import type {
  CharacterIdentity
} from "../identity/CharacterIdentity";


import {
  IdentityCapability
} from "../identity/IdentityCapability";


import {
  IdentityStatus
} from "../identity/IdentityStatus";


export const ThanhLongDuongCharacter:
CharacterIdentity = {

  id:
  "executor-dragon",


  name:
  "Thánh Long Đường",


  symbol:
  "🐉",


  description:
  "Cánh tay thực thi thứ nhất của Thánh Chủ, chuyên thực hiện các chỉ lệnh hợp lệ.",


  status:
  IdentityStatus.ACTIVE,


  role:
  "Execution Arm Alpha",


  capabilities:[

    IdentityCapability.EXECUTION

  ],


  limitations:[

    "Chỉ thực thi khi có chỉ lệnh hợp lệ.",

    "Không tự tạo quyết định.",

    "Không quản lý hệ thống.",

    "Không thay đổi Hiến pháp.",

    "Không vượt quá quyền được cấp."

  ],


  connectedModules:[

    "Scheduler",

    "WorkflowEngine",

    "RuntimeCommand",

    "ExecutionService"

  ]

};