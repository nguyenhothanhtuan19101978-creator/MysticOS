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


describe(
  "MCK-BI-CANH-DASHBOARD-READ-003 Dashboard Snapshot",
  () => {

    it(
      "provides dashboard snapshot through GET_DASHBOARD_SNAPSHOT",
      async () => {

        await bootCommunication();

        const invocation =
          new CouncilBicanhDashboardSnapshotInvocation();

        const response =
          invocation.invoke({
            requester:
              "COUNCIL",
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