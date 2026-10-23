export type CouncilBicanhRequestKind =
  | "REQUEST_EVIDENCE"
  | "SUBMIT_REVIEW";


export interface CouncilBicanhRequest {
  readonly kind: CouncilBicanhRequestKind;

  readonly requestId: string;

  readonly requester: string;

  readonly payload?: unknown;
}


export interface CouncilBicanhResponse<T = unknown> {

  readonly kind:
    | "EVIDENCE_RESPONSE"
    | "REVIEW_ACKNOWLEDGED";


  readonly requestId: string;

  readonly receiver: string;


  readonly createdAt: string;


  readonly payload: T;

}


export interface CouncilBicanhInteraction {

  handle<T = unknown>(
    request:
      CouncilBicanhRequest
  ):
    CouncilBicanhResponse<T>;

}