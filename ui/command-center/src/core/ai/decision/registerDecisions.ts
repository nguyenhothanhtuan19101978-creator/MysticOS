import {
 decisionManager
} from "./DecisionManager";



export function registerDecisions(){


 decisionManager.create({

  id:"decision-001",

  question:
  "Choose MysticOS growth direction",


  options:[

   "Enterprise AI",

   "Personal AI",

   "Automation Platform"

  ],


  confidence:0,


  reasoning:"",


  status:
  "pending",


  createdAt:
  Date.now()


 });


}