export interface DecisionAuthorityContract {

  source:
    | "brain"
    | "founder"
    | "operator";

  approved: boolean;

}
