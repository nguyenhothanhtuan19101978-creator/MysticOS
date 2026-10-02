import {
  queryBus,
} from "../../../communication";

import type {
  EvidenceContentSnapshot,
} from "../../evidence/content/EvidenceContentContract";

import type {
  CouncilBicanhDashboardSnapshotRequest,
  CouncilBicanhDashboardSnapshotResponse,
} from "./CouncilBicanhDashboardSnapshotContract";


export class CouncilBicanhDashboardSnapshotInvocation {

  async invoke(
  request:
    CouncilBicanhDashboardSnapshotRequest,
):
  Promise<CouncilBicanhDashboardSnapshotResponse> {

    const snapshot =
  await queryBus.executeAsync<EvidenceContentSnapshot>({
    name:
      "GET_DASHBOARD_SNAPSHOT",

    payload: {
      requester:
        request.requester,

      securityContext:
        request.securityContext,
    },
  });


    if (snapshot === null) {

      throw new Error(
        "Council Dashboard Snapshot requires GET_DASHBOARD_SNAPSHOT",
      );

    }


    return {

      source:
        "BICANH",

      capability:
        "GET_DASHBOARD_SNAPSHOT",

      available:
        snapshot.elements.length > 0,

      snapshot,

      retrievedAt:
        new Date().toISOString(),

    };

  }

}