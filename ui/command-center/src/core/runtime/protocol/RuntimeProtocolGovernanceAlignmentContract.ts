/**
 * MysticOS Runtime Protocol Governance Alignment Contract
 *
 * MCK-029A.5.12
 *
 * Read-only governance alignment result contract.
 */

export interface RuntimeProtocolGovernanceAlignmentResult {

    aligned: boolean;

    governanceStatus:
        | "ALIGNED"
        | "NOT_ALIGNED";

    reason?: string;

}