/**
 * MCK-EYE-004.1
 *
 * Architecture Memory Relationship
 */


export type ArchitectureRelation =


 "IMPORTS"

 |

 "DEPENDS_ON"

 |

 "EVOLVED_FROM"

 |

 "REPAIRED_BY";



export interface ArchitectureMemoryEdge {


 from:string;


 to:string;


 relation:ArchitectureRelation;



 createdAt:string;


}