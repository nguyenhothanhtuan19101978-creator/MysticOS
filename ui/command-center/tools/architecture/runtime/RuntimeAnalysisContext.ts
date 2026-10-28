import {
    RuntimeGraph
} from "./RuntimeGraphBuilder";


import {
    RuntimeUnknownInsight
} from "./RuntimeUnknownAnalyzer";



export interface RuntimeAnalysisContext {


    graph:RuntimeGraph;


    unknownInsights:RuntimeUnknownInsight[];


}