export interface VisualCorrectionDecision {

source:string;

changes:string[];

approved:boolean;

priority:
"LOW"
|
"MEDIUM"
|
"HIGH";

}

