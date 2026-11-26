import type { ValidationSeverity } from "../contracts/MysticNumberLabContracts";

export interface ValidationIssue {
    readonly code: string;
    readonly path: string;
    readonly message: string;
    readonly severity: ValidationSeverity;
}

export type ValidationResult<T> =
    | { readonly valid: true; readonly value: T; readonly issues: readonly ValidationIssue[] }
    | { readonly valid: false; readonly issues: readonly ValidationIssue[] };

export function validationSuccess<T>(value: T, issues: readonly ValidationIssue[] = []): ValidationResult<T> {
    return { valid: true, value, issues };
}

export function validationFailure<T = never>(issues: readonly ValidationIssue[]): ValidationResult<T> {
    return { valid: false, issues };
}
