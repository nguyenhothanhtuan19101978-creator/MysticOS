/**
 * MCK-EYE-003.8
 *
 * Evolution Cycle Contract
 */


export type EvolutionStatus =


 "OBSERVING"

 |

 "ANALYZING"

 |

 "IMPROVING"

 |

 "COMPLETED"

 |

 "FAILED";



export interface EvolutionCycle {


 id:string;



 status:EvolutionStatus;



 startedAt:string;



 completedAt?:string;


}