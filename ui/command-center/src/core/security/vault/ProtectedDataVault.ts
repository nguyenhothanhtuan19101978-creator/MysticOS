import type {
    SecurityContext
} from "../context/SecurityContextTypes";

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


    store(
        context: SecurityContext,
        classification: ProtectedDataClassification,
        data: string
    ): ProtectedDataRecord {


        if(
            context.status !== "VALID"
        ){

            throw new Error(
                "Security context is not valid"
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
    ): ProtectedDataAccessResult {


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

                timestamp:
                    Date.now(),

            };

        }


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

                timestamp:
                    Date.now(),

            };

        }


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

                timestamp:
                    Date.now(),

            };

        }


        return {

            allowed:
                true,

            record: {
                ...record
            },

            reason:
                "Protected data access granted",

            timestamp:
                Date.now(),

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