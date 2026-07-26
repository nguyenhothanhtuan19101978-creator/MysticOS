export type RecoveryAction =

    | "RESTART"

    | "ROLLBACK"

    | "RESTORE_BACKUP"

    | "LOCK_SYSTEM";

export interface RecoveryPlan {

    action: RecoveryAction;

    target: string;

    requiresFounderApproval: boolean;

}