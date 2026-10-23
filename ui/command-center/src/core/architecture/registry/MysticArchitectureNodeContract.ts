export type ArchitectureNodeState =
  | "STABLE"
  | "DEVELOPING"
  | "EXPERIMENTAL"
  | "DEPRECATED"
  | "REPAIR_REQUIRED";


export type MysticArchitectureNodeState =
  | "STABLE"
  | "DEVELOPING"
  | "EXPERIMENTAL"
  | "REPAIR_REQUIRED"
  | "DEPRECATED";


export interface MysticArchitectureNode {


  readonly id: string;


  readonly name: string;


  readonly domain:
    | "COUNCIL"
    | "BICANH"
    | "REALITY"
    | "INTELLIGENCE"
    | "RUNTIME"
    | "SECURITY"
    | "EVOLUTION";


  readonly purpose: string;


  readonly state:
    ArchitectureNodeState;


  readonly contracts:
    readonly string[];


  readonly implementations:
    readonly string[];


  readonly tests:
    readonly string[];


  readonly evidence:
    readonly string[];


  readonly dependencies:
    readonly string[];


  readonly nextAction:
    string;

}



export interface MysticArchitectureNodeStatus {


  readonly state:
    MysticArchitectureNodeState;


  readonly reason:
    string;


  readonly lastVerifiedAt:
    string;


  readonly nextAction:
    string;

}