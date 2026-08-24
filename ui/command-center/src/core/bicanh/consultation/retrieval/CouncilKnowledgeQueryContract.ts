export type CouncilKnowledgeQueryType =
  | "CAPABILITY"
  | "QUESTION"
  | "EVIDENCE"
  | "DECISION";


export interface CouncilKnowledgeQuery {

  readonly requester: string;

  readonly query: string;

  readonly type:
    CouncilKnowledgeQueryType;

}


export interface CouncilKnowledgeResult {


readonly found: boolean;


readonly matches:
readonly CouncilKnowledgeEntry[];


readonly createdAt:string;

}


export interface CouncilKnowledgeEntry {

readonly question:string;

readonly answer:string;

readonly evidence:
readonly string[];

readonly status:string;

}