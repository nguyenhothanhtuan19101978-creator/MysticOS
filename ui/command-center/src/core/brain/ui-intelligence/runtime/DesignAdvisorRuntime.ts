import {
AutonomousDesignAdvisor
}
from "../advisor/AutonomousDesignAdvisor";


export class DesignAdvisorRuntime {


private advisor =
new AutonomousDesignAdvisor();



createProposal(
surface:string,
problem:string
){


return this.advisor.advise(
surface,
problem
);


}


}
