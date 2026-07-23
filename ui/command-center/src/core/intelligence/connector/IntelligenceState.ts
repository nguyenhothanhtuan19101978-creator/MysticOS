import type {
 IntelligenceOverview
}
from "../executive/IntelligenceOverview";


import type {
 StrategicInsight
}
from "../insight/InsightType";


export interface IntelligenceState {

 overview:
 IntelligenceOverview | null;


 insights:
 StrategicInsight[];


 updatedAt:number;

}