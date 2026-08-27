import { AssignmentBoard
 } from "./components/AssignmentBoard";

import { AssignmentEditor
 } from "./components/AssignmentEditor";

import { ResourceAllocationPanel
 } from "./components/ResourceAllocationPanel";

import { JourneyTimeline
 } from "./components/JourneyTimeline";

import { AssignmentEvidencePanel
 } from "./components/AssignmentEvidencePanel";


export function OperationalAssignmentCommandSurface(){

 const assignments = [];


 return (

  <main>

   <AssignmentBoard
    assignments={assignments}
   />


   <AssignmentEditor />


   <ResourceAllocationPanel />


   <JourneyTimeline />


   <AssignmentEvidencePanel />


  </main>

 );

}


