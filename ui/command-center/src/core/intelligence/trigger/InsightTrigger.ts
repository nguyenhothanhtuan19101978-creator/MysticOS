import type {
 Trigger
} from "./Trigger";


export interface InsightTrigger
 extends Trigger {


 insightType:
 | "risk"
 | "opportunity"
 | "trend"
 | "anomaly";


 message:string;

}