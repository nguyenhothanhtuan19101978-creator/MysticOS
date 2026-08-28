import {
    afterEach,
    describe,
    expect,
    it
} from "vitest";

import {
    createSecurityContext
} from "../../context/SecurityContext";

import {
    securityContextManager
} from "../../context/SecurityContextManager";

import {
    SecurityContextIntegrityGate
} from "../../context/integrity/SecurityContextIntegrityGate";

import {
    capabilityGate
} from "../../capability/CapabilityGate";

import {
    revocationService
} from "../../revocation/RevocationService";

import {
    ProtectedDataVault
} from "../ProtectedDataVault";


describe(
    "MCK-SECURITY-FOUNDATION-001.16 Protected Data Vault Enforcement Integration",
    () => {

        afterEach(
            () => {

                securityContextManager.clearContext();

            }
        );


        const createAuthorizedContext = () => {

            const context =
                createSecurityContext({

                    id:
                        "founder",

                    type:
                        "FOUNDER",

                    name:
                        "Founder",

                    source:
                        "test",

                    verified:
                        true,

                    createdAt:
                        Date.now(),

                });


            context.authentication.status =
                "AUTHENTICATED";


            context.authentication.provider =
                "ZALO";


            context.authentication.authenticatedAt =
                Date.now();


            context.session.status =
                "ACTIVE";


            context.session.sessionId =
                "session-test";


            context.session.createdAt =
                Date.now();


            context.session.lastActiveAt =
                Date.now();


            context.status =
                "VALID";


            context.authorization.capabilities =
                [
                    "MEMORY_READ"
                ];


            /*
             * Establish the trusted SecurityContext.
             *
             * ProtectedDataVault.read(request) must
             * resolve its context from the SecurityContext
             * manager. The request itself is never trusted
             * as the source of authentication state.
             */

            securityContextManager.setContext(
                context
            );


            return context;

        };


        it(
            "allows the authenticated owner to read protected data",
            () => {

                const vault =
                    new ProtectedDataVault();


                const context =
                    createAuthorizedContext();


                const record =
                    vault.store(
                        context,
                        "SECRET",
                        "protected-value"
                    );


                const integrity =
                    new SecurityContextIntegrityGate().check(
                        context
                    );


                expect(
                    integrity.allowed
                ).toBe(true);


                const capability =
                    capabilityGate.enforce({

                        context,

                        capability:
                            "MEMORY_READ",

                        resource:
                            "protected-data",

                    });


                expect(
                    capability.allowed
                ).toBe(true);


                const result =
                    vault.read({
                        context:
    context,

                        contextId:
                            context.contextId,

                        identityId:
                            context.identity!.id,

                        capability:
                            "MEMORY_READ",

                        recordId:
                            record.id,

                    });


                expect(
                    result.allowed
                ).toBe(true);


                expect(
                    result.record?.data
                ).toBe(
                    "protected-value"
                );

            }
        );


        it(
            "denies a different identity",
            () => {

                const vault =
                    new ProtectedDataVault();


                const context =
                    createAuthorizedContext();


                const record =
                    vault.store(
                        context,
                        "SECRET",
                        "protected-value"
                    );


                const result =
                    vault.read({
                        context:
    context,

                        contextId:
                            context.contextId,

                        identityId:
                            "attacker",

                        capability:
                            "MEMORY_READ",

                        recordId:
                            record.id,

                    });


                expect(
                    result.allowed
                ).toBe(false);


                expect(
                    result.record
                ).toBeNull();

            }
        );


        it(
            "denies MACHINE_INTERVENTION from protected data access",
            () => {

                const vault =
                    new ProtectedDataVault();


                const context =
                    createAuthorizedContext();


                const record =
                    vault.store(
                        context,
                        "SECRET",
                        "protected-value"
                    );


                const result =
                    vault.read({
                        context:
    context,

                        contextId:
                            context.contextId,

                        identityId:
                            context.identity!.id,

                        capability:
                            "MACHINE_INTERVENTION",

                        recordId:
                            record.id,

                    });


                expect(
                    result.allowed
                ).toBe(false);


                expect(
                    result.record
                ).toBeNull();

            }
        );


        it(
            "denies an invalid security context",
            () => {

                const vault =
                    new ProtectedDataVault();


                const context =
                    createAuthorizedContext();


                const record =
                    vault.store(
                        context,
                        "SECRET",
                        "protected-value"
                    );


                context.status =
                    "INVALID";


                const integrity =
                    new SecurityContextIntegrityGate().check(
                        context
                    );


                expect(
                    integrity.allowed
                ).toBe(false);


                const result =
                    vault.read({

                        context:
    context,
                        contextId:
                            context.contextId,

                        identityId:
                            context.identity!.id,

                        capability:
                            "MEMORY_READ",

                        recordId:
                            record.id,

                    });


                expect(
                    result.allowed
                ).toBe(false);


                expect(
                    result.record
                ).toBeNull();

            }
        );


        it(
            "denies a revoked security context",
            () => {

                const vault =
                    new ProtectedDataVault();


                const context =
                    createAuthorizedContext();


                const record =
                    vault.store(
                        context,
                        "SECRET",
                        "protected-value"
                    );


                const before =
                    vault.read({

                        context:
    context,
                        contextId:
                            context.contextId,

                        identityId:
                            context.identity!.id,

                        capability:
                            "MEMORY_READ",

                        recordId:
                            record.id,

                    });


                expect(
                    before.allowed
                ).toBe(true);


                const revocation =
                    revocationService.revoke({

                        context,

                        target:
                            "CONTEXT",

                        reason:
                            "MCK-SECURITY-FOUNDATION-001.16 test",

                    });


                expect(
                    revocation.revoked
                ).toBe(true);


                expect(
                    context.status
                ).toBe(
                    "REVOKED"
                );


                expect(
                    context.authorization.capabilities
                ).toEqual([]);


                const integrity =
                    new SecurityContextIntegrityGate().check(
                        context
                    );


                expect(
                    integrity.allowed
                ).toBe(false);


                const capability =
                    capabilityGate.enforce({

                        context,

                        capability:
                            "MEMORY_READ",

                        resource:
                            "protected-data",

                    });


                expect(
                    capability.allowed
                ).toBe(false);


                const after =
                    vault.read({
                        context:
    context,

                        contextId:
                            context.contextId,

                        identityId:
                            context.identity!.id,

                        capability:
                            "MEMORY_READ",

                        recordId:
                            record.id,

                    });


                expect(
                    after.allowed
                ).toBe(false);


                expect(
                    after.record
                ).toBeNull();

            }
        );


        it(
            "denies a mismatched security context id",
            () => {

                const vault =
                    new ProtectedDataVault();


                const context =
                    createAuthorizedContext();


                const record =
                    vault.store(
                        context,
                        "SECRET",
                        "protected-value"
                    );


                const result =
                    vault.read({
                        context:
    context,

                        contextId:
                            "forged-context",

                        identityId:
                            context.identity!.id,

                        capability:
                            "MEMORY_READ",

                        recordId:
                            record.id,

                    });


                expect(
                    result.allowed
                ).toBe(false);


                expect(
                    result.record
                ).toBeNull();

            }
        );


        it(
            "does not expose protected data on denied access",
            () => {

                const vault =
                    new ProtectedDataVault();


                const context =
                    createAuthorizedContext();


                const record =
                    vault.store(
                        context,
                        "SECRET",
                        "protected-value"
                    );


                const result =
                    vault.read({
                        context:
    context,

                        contextId:
                            context.contextId,

                        identityId:
                            "attacker",

                        capability:
                            "MEMORY_READ",

                        recordId:
                            record.id,

                    });


                expect(
                    result.allowed
                ).toBe(false);


                expect(
                    result.record
                ).toBeNull();


                expect(
                    result.reason
                ).toContain(
                    "owner"
                );

            }
        );

    }
);