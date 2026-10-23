import {
    describe,
    expect,
    it,
    beforeEach
} from "vitest";

import {
    createSecurityContext
} from "../../context/SecurityContext";

import {
    securityEvidenceService
} from "../SecurityEvidenceService";

import {
    securityEvidenceBinding
} from "../SecurityEvidenceBinding";


function createContext() {

    return createSecurityContext({

        id:
            "founder-001",

        type:
            "FOUNDER",

        name:
            "Founder",

        source:
            "system-founder-bootstrap",

        verified:
            true,

        createdAt:
            Date.now(),

    });

}


describe(
    "MCK-SECURITY-FOUNDATION-001.8 Security Evidence Binding",
    () => {


        beforeEach(
            () => {

                securityEvidenceService.clear();

            }
        );


        it(
            "records identity verification evidence",
            () => {

                const context =
                    createContext();


                const evidence =
                    securityEvidenceBinding
                        .recordIdentityVerification(
                            context,
                            "Identity verification passed"
                        );


                expect(
                    evidence.eventType
                ).toBe(
                    "IDENTITY_VERIFIED"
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

            }
        );


        it(
            "records authorization decisions without changing them",
            () => {

                const context =
                    createContext();


                const evidence =
                    securityEvidenceBinding
                        .recordAuthorization(
                            context,
                            {

                                allowed:
                                    false,

                                capability:
                                    "MACHINE_INTERVENTION",

                                resource:
                                    "machine",

                                reason:
                                    "Authorization denied",

                                timestamp:
                                    Date.now(),

                            }
                        );


                expect(
                    evidence.eventType
                ).toBe(
                    "AUTHORIZATION_DENIED"
                );


                expect(
                    evidence.capability
                ).toBe(
                    "MACHINE_INTERVENTION"
                );


                expect(
                    evidence.reason
                ).toBe(
                    "Authorization denied"
                );


                expect(
                    context.status
                ).toBe(
                    "INVALID"
                );

            }
        );


        it(
            "records revocation evidence",
            () => {

                const context =
                    createContext();


                const evidence =
                    securityEvidenceBinding
                        .recordRevocation(
                            context,
                            {

                                revoked:
                                    true,

                                target:
                                    "SESSION",

                                contextId:
                                    context.contextId,

                                reason:
                                    "Session revoked",

                                timestamp:
                                    Date.now(),

                            }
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

            }
        );


    }
);