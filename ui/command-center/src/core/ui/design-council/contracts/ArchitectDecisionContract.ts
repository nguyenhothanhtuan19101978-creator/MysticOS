export interface ArchitectDecisionContract {

  architect: string;

  decision: string;

  reason: string;

  status:
    | "PROPOSED"
    | "APPROVED"
    | "REVISED";

}
