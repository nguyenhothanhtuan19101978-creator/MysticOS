export type RepairAction =
  | "CREATE_FILE"
  | "UPDATE_FILE"
  | "MOVE_FILE"
  | "RESTORE_IMPORT"
  | "RESTORE_CONTRACT";


export interface ArchitectureRepairPlan {

  id:string;


  diagnosis:{
    source:string;

    problem:string;

    severity:
      | "LOW"
      | "MEDIUM"
      | "HIGH"
      | "CRITICAL";
  };


  action:{
    type:RepairAction;

    target:string;

    payload?:unknown;
  };


  simulation:{
    passed:boolean;

    riskScore:number;
  };


  approval:{
    approved:boolean;

    authority:string;
  };

}