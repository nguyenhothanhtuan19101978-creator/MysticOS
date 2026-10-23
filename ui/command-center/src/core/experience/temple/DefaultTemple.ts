import {
  templeRegistry
} from "./TempleRegistry";



const areas = [


{
 id:
 "main-hall",

 name:
 "Đại Điện Thần Bí",

 symbol:
 "🏛",

 description:
 "Trung tâm điều phối của Thánh Điện.",

 status:
 "ACTIVE" as const
},



{
 id:
 "guardian-hall",

 name:
 "Điện Người Bảo Vệ",

 symbol:
 "👼",

 description:
 "Trung tâm giám sát và cảnh báo.",

 status:
 "ACTIVE" as const
},



{
 id:
 "mystic-hall",

 name:
 "Điện Người Thần Bí",

 symbol:
 "🌠",

 description:
 "Không gian trí tuệ và phân tích.",

 status:
 "ACTIVE" as const
},



{
 id:
 "council-hall",

 name:
 "Hội Đồng Điện",

 symbol:
 "🏛",

 description:
 "Không gian phản biện và tư vấn.",

 status:
 "ACTIVE" as const
},



{
 id:
 "dragon-hall",

 name:
 "Thánh Long Đường",

 symbol:
 "🐉",

 description:
 "Khu vực thực thi nhiệm vụ.",

 status:
 "ACTIVE" as const
},



{
 id:
 "phoenix-hall",

 name:
 "Thánh Phụng Đường",

 symbol:
 "🦚",

 description:
 "Khu vực vận hành tự động.",

 status:
 "ACTIVE" as const
}

];



areas.forEach(
 area =>
 templeRegistry.register(area)
);