export interface RealityFeedbackSignal {


presenceId:string;


signal:
 | "stable"
 | "changing"
 | "unstable";


confidence:number;


timestamp:number;


}
