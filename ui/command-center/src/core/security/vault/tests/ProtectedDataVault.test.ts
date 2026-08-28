import {
    describe,
    expect,
    it
} from "vitest";

import {
    createSecurityContext
} from "../../context/SecurityContext";

import {
    ProtectedDataVault
} from "../ProtectedDataVault";


describe(
    "MCK-SECURITY-FOUNDATION-001.9 Protected Data Vault",
    () => {


        it(
            "stores protected data for the authenticated owner",
            () => {

                const vault =
                    new ProtectedDataVault();

                const context =
                    createSecurityContext({
                        id:
                            "founder-001",

                        type:
                            "FOUNDER",

                        name:
                            "Founder",

                        source:
                            "system",

                        verified:
                            true,

                        createdAt:
                            Date.now(),

                    });


                context.status =
                    "VALID";


                const record =
                    vault.store(
                        context,
                        "SECRET",
                        "protected-value"
                    );


                expect(
                    record.ownerIdentityId
                ).toBe(
                    "founder-001"
                );


                expect(
                    vault.has(record.id)
                ).toBe(true);

            }
        );


        it(
            "denies access from a different identity",
            () => {

                const vault =
                    new ProtectedDataVault();


                const context =
                    createSecurityContext({
                        id:
                            "founder-001",

                        type:
                            "FOUNDER",

                        name:
                            "Founder",

                        source:
                            "system",

                        verified:
                            true,

                        createdAt:
                            Date.now(),

                    });


                context.status =
                    "VALID";


                const record =
                    vault.store(
                        context,
                        "SECRET",
                        "protected-value"
                    );


                const result =
                    vault.read({

                        contextId:
                            context.contextId,

                        identityId:
                            "attacker-001",

                        capability:
                            "IDENTITY_READ",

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
            "denies machine intervention as a data access capability",
            () => {

                const vault =
                    new ProtectedDataVault();


                const context =
                    createSecurityContext({
                        id:
                            "founder-001",

                        type:
                            "FOUNDER",

                        name:
                            "Founder",

                        source:
                            "system",

                        verified:
                            true,

                        createdAt:
                            Date.now(),

                    });


                context.status =
                    "VALID";


                const record =
                    vault.store(
                        context,
                        "SECRET",
                        "protected-value"
                    );


                const result =
                    vault.read({

                        contextId:
                            context.contextId,

                        identityId:
                            "founder-001",

                        capability:
                            "MACHINE_INTERVENTION",

                        recordId:
                            record.id,

                    });


                expect(
                    result.allowed
                ).toBe(false);

            }
        );


}
);