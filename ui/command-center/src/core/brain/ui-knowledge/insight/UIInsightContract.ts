export interface UIInsightContract {

  id: string;

  type:
    | "ROOT_CAUSE"
    | "IMPACT"
    | "PATTERN";


  message: string;


  confidence: number;


  relatedNodes: string[];

}
