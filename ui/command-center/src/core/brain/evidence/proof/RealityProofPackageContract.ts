/**
 * MCK-BRAIN-EVIDENCE-003-A
 *
 * Reality Proof Package Contract
 *
 * Aggregates all MysticOS evolution evidence.
 */


import type {
  MysticEyeScreenshotEvidence,
} from "../../../intelligence/eye/evidence/screenshot";

import type {
  MysticEyeRuntimeTraceEvidence,
} from "../../../intelligence/eye/evidence/runtime";



export const
REALITY_PROOF_PACKAGE_VERSION =
"1.0" as const;




export interface GitEvidence {


 commit:
   string;


 tag?:
   string;


}



export interface BuildEvidence {


 passed:
   boolean;


 command:
   string;


}



export interface TestEvidence {


 passed:
   boolean;


 command:
   string;


}



export interface RealityProofPackage {


 id:
   string;


 createdAt:
   string;



 git:
   GitEvidence;



 build:
   BuildEvidence;



 tests:
   TestEvidence;



 screenshot?:
   MysticEyeScreenshotEvidence;



 runtimeTrace?:
   MysticEyeRuntimeTraceEvidence;


}