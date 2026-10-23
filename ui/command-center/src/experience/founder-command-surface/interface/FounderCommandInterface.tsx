import {FounderCommandLayout,
} from "./FounderCommandLayout";


import { FounderMissionSpace,
 } from "./components/FounderMissionSpace";


import { FounderOperationSpace,
 } from "./components/FounderOperationSpace";


import { FounderDecisionSpace,
 } from "./components/FounderDecisionSpace";


import { FounderReflectionSpace,
 } from "./components/FounderReflectionSpace";



export function FounderCommandInterface(){

  return (

    <FounderCommandLayout>

      <FounderMissionSpace />

      <FounderOperationSpace />

      <FounderDecisionSpace />

      <FounderReflectionSpace />

    </FounderCommandLayout>

  );

}



