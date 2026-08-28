import {
    describe,
    expect,
    it,
} from "vitest";

import {
    bootstrapFounderSecurityContext
} from "../SecurityContextBootstrap";

import {
    securityContextManager
} from "../SecurityContextManager";


describe(
    "MCK-SECURITY-FOUNDATION-001.2 Founder Identity Bootstrap",
    () => {


        it(
            "bootstraps canonical Founder identity without authentication",
            () => {

                securityContextManager.clearContext();


                const result =
                    bootstrapFounderSecurityContext();


                expect(
                    result.success
                ).toBe(true);


                expect(
                    result.context.identity?.id
                ).toBe("FOUNDER-001");


                expect(
                    result.context.identity?.type
                ).toBe("FOUNDER");


                expect(
                    result.context.identity?.verified
                ).toBe(true);


                expect(
                    result.context.authentication.status
                ).toBe("UNAUTHENTICATED");


                expect(
                    result.context.session.status
                ).toBe("INACTIVE");


                expect(
                    result.context.authorization.capabilities
                ).toEqual([]);


                expect(
                    result.context.status
                ).toBe("INVALID");

            }
        );

    }
);