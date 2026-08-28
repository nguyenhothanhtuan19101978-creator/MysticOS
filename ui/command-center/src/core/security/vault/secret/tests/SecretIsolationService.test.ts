import {
    describe,
    expect,
    it
} from "vitest";

import {
    createSecurityContext
} from "../../../context/SecurityContext";

import {
    SecretIsolationService
} from "../SecretIsolationService";


function createFounderContext() {

    const context =
        createSecurityContext({

            id:
                "founder-001",

            type:
                "FOUNDER",

            name:
                "Founder",

            source:
                "system-founder",

            verified:
                true,

            createdAt:
                Date.now(),

        });


    context.status =
        "VALID";


    return context;

}


describe(
    "MCK-SECURITY-FOUNDATION-001.10 Secret Isolation",
    () => {


        it(
            "stores ciphertext instead of plaintext",
            () => {

                const service =
                    new SecretIsolationService();

                const context =
                    createFounderContext();


                const record =
                    service.store(
                        context,
                        {

                            contextId:
                                context.contextId,

                            identityId:
                                "founder-001",

                            classification:
                                "FOUNDER",

                            plaintext:
                                "super-secret",

                        }
                    );


                expect(
                    record.ciphertext
                ).not.toBe(
                    "super-secret"
                );

                expect(
                    record.ciphertext
                ).toBeTruthy();

            }
        );


        it(
            "allows the owner to recover the secret through the isolation boundary",
            () => {

                const service =
                    new SecretIsolationService();

                const context =
                    createFounderContext();


                const record =
                    service.store(
                        context,
                        {

                            contextId:
                                context.contextId,

                            identityId:
                                "founder-001",

                            classification:
                                "FOUNDER",

                            plaintext:
                                "super-secret",

                        }
                    );


                const result =
                    service.read(
                        context,
                        {

                            contextId:
                                context.contextId,

                            identityId:
                                "founder-001",

                            secretId:
                                record.id,

                        }
                    );


                expect(
                    result.allowed
                ).toBe(true);

                expect(
                    result.plaintext
                ).toBe(
                    "super-secret"
                );

            }
        );


        it(
            "denies another identity without exposing plaintext",
            () => {

                const service =
                    new SecretIsolationService();

                const context =
                    createFounderContext();


                const record =
                    service.store(
                        context,
                        {

                            contextId:
                                context.contextId,

                            identityId:
                                "founder-001",

                            classification:
                                "FOUNDER",

                            plaintext:
                                "super-secret",

                        }
                    );


                const result =
                    service.read(
                        context,
                        {

                            contextId:
                                context.contextId,

                            identityId:
                                "attacker-001",

                            secretId:
                                record.id,

                        }
                    );


                expect(
                    result.allowed
                ).toBe(false);

                expect(
                    result.plaintext
                ).toBeNull();

            }
        );


    }
);