export type MysticMemberRole =
  | "FOUNDER"
  | "MYSTIC_EYE"
  | "MYSTIC_BRAIN"
  | "UI_ARCHITECT"
  | "REALITY_ARCHITECT";


export interface MemberIdentity {

  id:string;

  name:string;

  role:MysticMemberRole;

}