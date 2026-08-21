/**
 * MCK-TEMPLE-REALITY-008.1
 *
 * Collaborative Realm Member
 *
 */


export type RealmMemberRole =

    | "FOUNDER"
    | "MYSTIC_EYE"
    | "MYSTIC_BRAIN"
    | "UI_ARCHITECT"
    | "REALITY_ARCHITECT";




export interface RealmMember {


    id:string;


    name:string;


    role:RealmMemberRole;


    joinedAt:string;


}