export interface MysticRealmContract {

  id: string;

  name: string;

  scenes: unknown[];

  state:
    | "CREATED"
    | "DESIGNING"
    | "OBSERVING"
    | "MATERIALIZED";

}
