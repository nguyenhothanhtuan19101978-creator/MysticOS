/**
 * MCK-EYE-004
 *
 * Architecture Signal
 */


export type ArchitectureSignalType =


 "HEALTHY"

 |

 "DRIFT"

 |

 "DEGRADATION"

 |

 "CRITICAL";



export interface ArchitectureSignal {


 id:string;


 source:string;


 type:ArchitectureSignalType;


 message:string;


 severity:number;


 detectedAt:string;


}