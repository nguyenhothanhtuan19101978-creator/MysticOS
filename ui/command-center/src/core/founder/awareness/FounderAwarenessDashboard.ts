import type { FounderInsight }
from "./FounderInsight";


export interface FounderAwarenessDashboard {


    founderId: string;


    status:
        | "CLEAR"
        | "ATTENTION"
        | "CRITICAL";


    insights:
        FounderInsight[];


    lastUpdated: number;
}
