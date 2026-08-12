export type MysticOSRealmPortalTransition =
    | "IDLE"
    | "OPENING"
    | "ENTERING"
    | "CLOSED";


export interface MysticOSRealmPortalContract {

    id: string;

    realmId: string;

    active: boolean;

    destination: string;

    transition: MysticOSRealmPortalTransition;

}