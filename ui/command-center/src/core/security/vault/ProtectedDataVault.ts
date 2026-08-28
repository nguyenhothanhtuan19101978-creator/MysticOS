import type {
    SecurityContext
} from "../context/SecurityContextTypes";

import {
    securityContextManager
} from "../context/SecurityContextManager";

import {
    SecurityContextIntegrityGate
} from "../context/integrity/SecurityContextIntegrityGate";

import type {
    ProtectedDataAccessRequest,
    ProtectedDataAccessResult,
    ProtectedDataClassification,
    ProtectedDataRecord
} from "./ProtectedDataVaultTypes";


export class ProtectedDataVault {


    private records:
        Map<string, ProtectedDataRecord> =
        new Map();


    private readonly integrityGate =
        new SecurityContextIntegrityGate();


    store(
        context: SecurityContext,
        classification: ProtectedDataClassification,
        data: string
    ): ProtectedDataRecord {


        /*
         * Store is itself protected by the supplied
         * SecurityContext.
         *
         * The context must represent a valid
         * authenticated security principal.
         */

        const integrity =
            this.integrityGate.check(
                context
            );


        if(!integrity.allowed){

            throw new Error(
                integrity.reason
            );

        }


        if(
            !context.identity
        ){

            throw new Error(
                "Security context has no identity"
            );

        }


        const now =
            Date.now();


        const record: ProtectedDataRecord = {

            id:
                crypto.randomUUID(),

            classification,

            ownerIdentityId:
                context.identity.id,

            data,

            encrypted:
                false,

            createdAt:
                now,

            updatedAt:
                now,

        };


        this.records.set(
            record.id,
            record
        );


        return record;

    }


    read(
        request: ProtectedDataAccessRequest
    ): ProtectedDataAccessResult;


    read(
        context: SecurityContext,
        request: ProtectedDataAccessRequest
    ): ProtectedDataAccessResult;


    read(
        contextOrRequest:
            SecurityContext |
            ProtectedDataAccessRequest,
        maybeRequest?:
            ProtectedDataAccessRequest
    ): ProtectedDataAccessResult {


        const timestamp =
            Date.now();


        /*
         * Context resolution.
         *
         * Two supported forms exist:
         *
         *   read(request)
         *       -> resolve trusted context from
         *          SecurityContextManager
         *
         *   read(context, request)
         *       -> use the explicitly supplied context
         *
         * Neither form permits a request-only
         * security bypass.
         */

        const context:
            SecurityContext | null =
            maybeRequest
                ? contextOrRequest as SecurityContext
                : securityContextManager.getContext();


        const request:
            ProtectedDataAccessRequest =
            maybeRequest
                ? maybeRequest
                : contextOrRequest as ProtectedDataAccessRequest;


        /*
         * Resolve the protected record.
         *
         * A missing record never exposes data.
         */

        const record =
            this.records.get(
                request.recordId
            );


        if(!record){

            return {

                allowed:
                    false,

                record:
                    null,

                reason:
                    "Protected data record not found",

                timestamp,

            };

        }


        /*
         * Mandatory security boundary.
         *
         * Every protected-data read must pass
         * SecurityContextIntegrityGate.
         *
         * This validates:
         *
         * - context existence
         * - context status
         * - context identity
         * - authentication state
         * - authentication provider
         * - authentication timestamp
         * - active session
         * - session identity
         * - session timestamps
         * - context timestamps
         * - structural validity
         */

        const integrity =
            this.integrityGate.check(
                context
            );


        if(!integrity.allowed){

            return {

                allowed:
                    false,

                record:
                    null,

                reason:
                    integrity.reason,

                timestamp,

            };

        }


        /*
         * At this point the integrity gate guarantees
         * that context and identity exist.
         */

        if(!context){

            return {

                allowed:
                    false,

                record:
                    null,

                reason:
                    "Security context is missing",

                timestamp,

            };

        }


        if(!context.identity){

            return {

                allowed:
                    false,

                record:
                    null,

                reason:
                    "Security context has no identity",

                timestamp,

            };

        }


        /*
         * Context binding.
         *
         * The request must reference the exact
         * SecurityContext currently trusted by the
         * security boundary.
         */

        if(
            context.contextId !==
            request.contextId
        ){

            return {

                allowed:
                    false,

                record:
                    null,

                reason:
                    "Security context mismatch",

                timestamp,

            };

        }


        /*
         * Identity binding.
         *
         * The identity authenticated inside the
         * trusted SecurityContext must match the
         * identity presented by the request.
         */

        if(
            context.identity.id !==
            request.identityId
        ){

            return {

                allowed:
                    false,

                record:
                    null,

                reason:
                    "Protected data owner mismatch",

                timestamp,

            };

        }


        /*
         * Capability boundary.
         *
         * Only explicitly authorized protected-data
         * capabilities may access the vault.
         *
         * MACHINE_INTERVENTION is intentionally
         * excluded.
         */

        if(
            request.capability !==
            "IDENTITY_READ"
            &&
            request.capability !==
            "MEMORY_READ"
            &&
            request.capability !==
            "EVIDENCE_READ"
        ){

            return {

                allowed:
                    false,

                record:
                    null,

                reason:
                    "Capability does not permit protected data access",

                timestamp,

            };

        }


        /*
         * Owner enforcement.
         *
         * The protected record itself remains bound
         * to the identity that created it.
         *
         * This is an independent security boundary
         * from request identity validation.
         */

        if(
            record.ownerIdentityId !==
            request.identityId
        ){

            return {

                allowed:
                    false,

                record:
                    null,

                reason:
                    "Protected data owner mismatch",

                timestamp,

            };

        }


        /*
         * Successful access.
         *
         * Return a copy rather than the internal
         * Map object reference.
         */

        return {

            allowed:
                true,

            record: {
                ...record
            },

            reason:
                "Protected data access granted",

            timestamp,

        };

    }


    has(
        recordId: string
    ): boolean {

        return this.records.has(
            recordId
        );

    }


    clear(): void {

        this.records.clear();

    }

}


export const protectedDataVault =
    new ProtectedDataVault();