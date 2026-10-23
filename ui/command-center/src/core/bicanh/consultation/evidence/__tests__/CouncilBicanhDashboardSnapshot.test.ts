import {
  describe,
  expect,
  it,
} from "vitest";

import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";

import {
  queryBus,
} from "../../../../communication";

import {
  CouncilBicanhDashboardSnapshotInvocation,
} from "../CouncilBicanhDashboardSnapshotInvocation";
import {
  founderIdentityBootstrap,
} from "../../../../security/identity/FounderIdentityBootstrap";

import {
  createSecurityContext,
} from "../../../../security/context/SecurityContext";

import {
  founderAuthenticationActivation,
} from "../../../../security/authentication/FounderAuthenticationActivation";
import {
  securityContextManager,
} from "../../../../security/context/SecurityContextManager";
describe(
  "MCK-BI-CANH-DASHBOARD-READ-003 Dashboard Snapshot",
  () => {

    it(
      "provides dashboard snapshot through GET_DASHBOARD_SNAPSHOT",
      async () => {

        await bootCommunication();
        const identity =
  founderIdentityBootstrap.bootstrap();

const context =
  createSecurityContext(
    identity,
  );

const activation =
  founderAuthenticationActivation.activateFromAuthentication(
    context,
    {
      authenticated: true,
      provider: "SECONDARY",
      identityId: identity.id,
      authenticatedAt: Date.now(),
      reason: "Test Founder authentication",
    },
  );

expect(
  activation.success,
).toBe(true);

securityContextManager.setContext(
  activation.context,
);
const invocation =
  new CouncilBicanhDashboardSnapshotInvocation();
const response =
  await invocation.invoke({
    requester: "COUNCIL",
    securityContext: activation.context,
  });


        expect(
          response.source,
        )
          .toBe("BICANH");


        expect(
          response.capability,
        )
          .toBe("GET_DASHBOARD_SNAPSHOT");


        expect(
          response.snapshot,
        )
          .toBeDefined();


        expect(
          response.snapshot.counts,
        )
          .toBeDefined();


        expect(
          queryBus.listQueries(),
        )
          .toContain(
            "GET_DASHBOARD_SNAPSHOT",
          );

      },
    );

  },
);