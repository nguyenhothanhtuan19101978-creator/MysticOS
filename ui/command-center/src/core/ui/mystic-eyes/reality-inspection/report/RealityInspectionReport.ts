export interface RealityInspectionReport {


screen:string;


 observations: Array<{
   counts?: Record<string, number>;
   headings?: readonly string[];
   visibleText?: string;
   target?: string;
   visible?: boolean;
   mounted?: boolean;
   responsive?: boolean;
   issues?: unknown[];
 }>;


status:
"PASS"
|
"WARNING"
|
"FAIL";


}

