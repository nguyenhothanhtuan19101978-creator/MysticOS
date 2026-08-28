import {
    beforeEach,
    describe,
    expect,
    it
} from "vitest";

import {
    createSecurityContext
} from "../../context/SecurityContext";

import {
    securityEvidenceService
} from "../../evidence/SecurityEvidenceService";

import {
    securityEvidenceBinding
} from "../../evidence/SecurityEvidenceBinding";

import {
    securityContextIntegrityGate
} from "../../context/integrity/SecurityContextIntegrityGate";

import {
    capabilityGate
} from "../../capability/CapabilityGate";

import {
    revocationService
} from "../../revocation/RevocationService";


function createValidContext() {

    const context =
        createSecurityContext({

            id:
                "founder-001",

            type:
                "FOUNDER",

            name:
                "Founder",

            source:
                "security-evidence-integration-test",

            verified:
                true,

            createdAt:
                Date.now(),

        });


    context.status =
        "VALID";


    context.authentication.status =
        "AUTHENTICATED";


    context.authentication.provider =
        "ZALO";


    context.authentication.authenticatedAt =
        Date.now();


    context.session.status =
        "ACTIVE";


    context.session.sessionId =
        "session-001";


    context.session.createdAt =
        Date.now();


    context.session.lastActiveAt =
        Date.now();


    return context;

}


describe(
    "MCK-SECURITY-FOUNDATION-001.15 Security Evidence Enforcement Integration Boundary",
    () => {


        beforeEach(
            () => {

                securityEvidenceService.clear();

            }
        );


        it(
            "records evidence for an allowed capability decision",
            () => {

                const context =
                    createValidContext();


                context.authorization.capabilities =
                    [
                        "COMMAND_EXECUTE"
                    ];


                const integrity =
                    securityContextIntegrityGate.check(
                        context
                    );


                expect(
                    integrity.allowed
                ).toBe(true);


                const capability =
                    capabilityGate.enforce({

                        context,

                        capability:
                            "COMMAND_EXECUTE",

                        resource:
                            "command",

                    });


                expect(
                    capability.allowed
                ).toBe(true);


                const authorization =
                    securityEvidenceBinding.recordAuthorization(
                        context,
                        {

                            allowed:
                                capability.allowed,

                            capability:
                                capability.capability,

                            resource:
                                capability.resource,

                            reason:
                                capability.reason,

                            timestamp:
                                capability.timestamp,

                        }
                    );


                expect(
                    authorization.eventType
                ).toBe(
                    "AUTHORIZATION_GRANTED"
                );


                expect(
                    authorization.contextId
                ).toBe(
                    context.contextId
                );


                expect(
                    authorization.identityId
                ).toBe(
                    "founder-001"
                );


                expect(
                    authorization.capability
                ).toBe(
                    "COMMAND_EXECUTE"
                );


                expect(
                    authorization.resource
                ).toBe(
                    "command"
                );


                expect(
                    securityEvidenceService
                        .getRecordsByContext(
                            context.contextId
                        )
                ).toHaveLength(1);

            }
        );


        it(
            "records evidence for a denied capability decision",
            () => {

                const context =
                    createValidContext();


                context.authorization.capabilities =
                    [];


                const capability =
                    capabilityGate.enforce({

                        context,

                        capability:
                            "MACHINE_INTERVENTION",

                        resource:
                            "machine",

                    });


                expect(
                    capability.allowed
                ).toBe(false);


                const authorization =
                    securityEvidenceBinding.recordAuthorization(
                        context,
                        {

                            allowed:
                                capability.allowed,

                            capability:
                                capability.capability,

                            resource:
                                capability.resource,

                            reason:
                                capability.reason,

                            timestamp:
                                capability.timestamp,

                        }
                    );


                expect(
                    authorization.eventType
                ).toBe(
                    "AUTHORIZATION_DENIED"
                );


                


                expect(
                    authorization.reason
                ).toBe(
                    capability.reason
                );


                expect(
                    capability.allowed
                ).toBe(false);

            }
        );


        it(
            "records revocation evidence after revocation",
            () => {

                const context =
                    createValidContext();


                context.authorization.capabilities =
                    [
                        "COMMAND_EXECUTE"
                    ];


                const result =
                    revocationService.revoke({

                        context,

                        target:
                            "SESSION",

                        reason:
                            "Security session revoked",

                    });


                expect(
                    result.revoked
                ).toBe(true);


                const evidence =
                    securityEvidenceBinding.recordRevocation(
                        context,
                        result
                    );


                expect(
                    evidence.eventType
                ).toBe(
                    "SECURITY_CONTEXT_REVOKED"
                );


                expect(
                    evidence.contextId
                ).toBe(
                    context.contextId
                );


                expect(
                    evidence.identityId
                ).toBe(
                    "founder-001"
                );


                expect(
                    evidence.reason
                ).toBe(
                    "Security session revoked"
                );


                expect(
                    context.status
                ).toBe(
                    "REVOKED"
                );


                expect(
                    context.authorization.capabilities
                ).toEqual([]);

            }
        );


        it(
            "proves evidence recording cannot replace enforcement",
            () => {

                const context =
                    createValidContext();


                context.authorization.capabilities =
                    [];


                const capability =
                    capabilityGate.enforce({

                        context,

                        capability:
                            "MACHINE_INTERVENTION",

                        resource:
                            "machine",

                    });


                expect(
                    capability.allowed
                ).toBe(false);


                const evidence =
                    securityEvidenceBinding.recordAuthorization(
                        context,
                        {

                            allowed:
                                capability.allowed,

                            capability:
                                capability.capability,

                            resource:
                                capability.resource,

                            reason:
                                capability.reason,

                            timestamp:
                                capability.timestamp,

                        }
                    );


                expect(
                    evidence.eventType
                ).toBe(
                    "AUTHORIZATION_DENIED"
                );


                expect(
                    capability.allowed
                ).toBe(false);


                expect(
                    context.authorization.capabilities
                ).toEqual([]);

            }
        );


        it(
            "preserves evidence history by security context",
            () => {

                const context =
                    createValidContext();


                securityEvidenceBinding.recordIdentityVerification(
                    context,
                    "Identity verification passed"
                );


                securityEvidenceBinding.recordAuthentication(
                    context,
                    true,
                    "Authentication succeeded"
                );


                const records =
                    securityEvidenceService
                        .getRecordsByContext(
                            context.contextId
                        );


                expect(
                    records
                ).toHaveLength(2);


                expect(
                    records[0].eventType
                ).toBe(
                    "IDENTITY_VERIFIED"
                );


                expect(
                    records[1].eventType
                ).toBe(
                    "AUTHENTICATION_SUCCEEDED"
                );


                expect(
                    records.every(
                        record =>
                            record.contextId ===
                            context.contextId
                    )
                ).toBe(true);

            }
        );


    }
);
