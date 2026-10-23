import type {
  RecommendationReason
} from "./RecommendationReason";


export interface RecommendationRecord {

  source:
    "MYSTIC_BRAIN";


  type:
    "RECOMMENDATION_RECORD";


  recommendation:
    string;


  reason:
    RecommendationReason;


  authority:
    "RECOMMENDATION_ONLY";


  timestamp:
    string;

}
