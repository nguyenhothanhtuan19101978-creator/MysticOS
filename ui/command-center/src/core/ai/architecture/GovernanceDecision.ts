/**
 * MysticOS Architecture Intelligence
 *
 * Governance Decision Contract
 *
 * MCK-019.C.6.6.3
 */





export type GovernanceStatus =

    "APPROVED"

    |

    "WARNING"

    |

    "BLOCKED";








export interface GovernanceDecision {



    status:
        GovernanceStatus;



    reasons:
        string[];



    timestamp:
        string;



}