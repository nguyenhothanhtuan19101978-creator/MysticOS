import type {
    SecurityContext
} from "../../context/SecurityContextTypes";

import {
    secretEncryptionService
} from "./SecretEncryptionService";

import type {
    SecretRecord,
    SecretStoreRequest,
    SecretReadRequest,
    SecretAccessResult
} from "./SecretTypes";


export class SecretIsolationService {


    private secrets:
        Map<string, SecretRecord> =
        new Map();


    store(
        context: SecurityContext,
        request: SecretStoreRequest
    ): SecretRecord {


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


        if(
            context.contextId !==
            request.contextId
        ){

            throw new Error(
                "Security context mismatch"
            );

        }


        if(
            context.identity.id !==
            request.identityId
        ){

            throw new Error(
                "Secret owner identity mismatch"
            );

        }


        const now =
            Date.now();


        const record: SecretRecord = {

            id:
                crypto.randomUUID(),

            ownerIdentityId:
                request.identityId,

            classification:
                request.classification,

            ciphertext:
                secretEncryptionService.encrypt(
                    request.plaintext
                ),

            createdAt:
                now,

            updatedAt:
                now,

        };


        this.secrets.set(
            record.id,
            record
        );


        return record;

    }


    read(
        context: SecurityContext,
        request: SecretReadRequest
    ): SecretAccessResult {


        const secret =
            this.secrets.get(
                request.secretId
            );


        if(!secret){

            return {

                allowed:
                    false,

                secretId:
                    null,

                plaintext:
                    null,

                reason:
                    "Secret not found",

                timestamp:
                    Date.now(),

            };

        }


        if(
            context.status !==
            "VALID"
        ){

            return {

                allowed:
                    false,

                secretId:
                    secret.id,

                plaintext:
                    null,

                reason:
                    "Security context is not valid",

                timestamp:
                    Date.now(),

            };

        }


        if(
            !context.identity
        ){

            return {

                allowed:
                    false,

                secretId:
                    secret.id,

                plaintext:
                    null,

                reason:
                    "Security context has no identity",

                timestamp:
                    Date.now(),

            };

        }


        if(
            context.contextId !==
            request.contextId
        ){

            return {

                allowed:
                    false,

                secretId:
                    secret.id,

                plaintext:
                    null,

                reason:
                    "Security context mismatch",

                timestamp:
                    Date.now(),

            };

        }


        if(
            context.identity.id !==
            request.identityId
        ){

            return {

                allowed:
                    false,

                secretId:
                    secret.id,

                plaintext:
                    null,

                reason:
                    "Secret owner identity mismatch",

                timestamp:
                    Date.now(),

            };

        }


        return {

            allowed:
                true,

            secretId:
                secret.id,

            plaintext:
                secretEncryptionService.decrypt(
                    secret.ciphertext
                ),

            reason:
                "Secret access granted",

            timestamp:
                Date.now(),

        };

    }


    has(
        secretId: string
    ): boolean {

        return this.secrets.has(
            secretId
        );

    }


    clear(): void {

        this.secrets.clear();

    }

}


export const secretIsolationService =
    new SecretIsolationService();