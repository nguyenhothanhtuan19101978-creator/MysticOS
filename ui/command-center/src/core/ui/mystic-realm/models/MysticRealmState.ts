export interface MysticRealmState {

  realmId: string;

  status:
    | "CREATED"
    | "DESIGNING"
    | "OBSERVING"
    | "MATERIALIZED";

}
