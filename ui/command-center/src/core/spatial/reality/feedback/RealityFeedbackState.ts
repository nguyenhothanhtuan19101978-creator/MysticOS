export interface RealityFeedbackState {


presenceId:string;


status:
 | "stable"
 | "changing"
 | "unstable";


confidence:number;


active:boolean;


}
