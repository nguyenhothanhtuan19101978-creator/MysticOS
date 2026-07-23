import {
 departmentRegistry
}
from "./DepartmentRegistry";



export function registerDepartments(){



 departmentRegistry.register({

  id:"knowledge",

  name:"Knowledge Department",

  mission:
  "Research, learning and memory",

  agents:[
   "knowledge-agent"
  ]

 });



 departmentRegistry.register({

  id:"council",

  name:"AI Council Department",

  mission:
  "Decision support and analysis",

  agents:[
   "council-agent"
  ]

 });



 departmentRegistry.register({

  id:"strategy",

  name:"Strategy Department",

  mission:
  "Future planning and simulation",

  agents:[
   "strategy-agent"
  ]

 });


}