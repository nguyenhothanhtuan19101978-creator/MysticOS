export type GroundingSourceKind =
  | "FILE"
  | "CAPABILITY"
  | "TEST"
  | "CHECKPOINT";


export interface ConsultationEvidenceReference {

  readonly kind:
    GroundingSourceKind;


  readonly reference:
    string;


  readonly description:
    string;

}


export interface ConsultationEvidenceGrounding {

  readonly grounded:
    boolean;


  readonly references:
    readonly ConsultationEvidenceReference[];


  readonly createdAt:
    string;

}