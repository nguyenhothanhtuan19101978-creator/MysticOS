/**
 * MCK-EYE-004.1
 *
 * Architecture Memory Node
 */


export type ArchitectureNodeType =


 "FILE"

 |

 "MODULE"

 |

 "COMPONENT"

 |

 "SERVICE";



export interface ArchitectureMemoryNode {


 id:string;


 name:string;


 path:string;


 type:ArchitectureNodeType;



 healthScore:number;



 observations:number;



 lastSeen:string;


}