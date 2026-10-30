/**
 * MCK-EYE-003.6
 *
 * Repair Simulation Contract
 */


export interface RepairSimulation {


 repairId:string;


 targetFile:string;



 beforeState:{


  exists:boolean;


  size:number;


 };



 proposedAction:string;



 predictedResult:string;



 riskLevel:

 "LOW"

 |

 "MEDIUM"

 |

 "HIGH"

 |

 "CRITICAL";



 simulatedAt:string;


}