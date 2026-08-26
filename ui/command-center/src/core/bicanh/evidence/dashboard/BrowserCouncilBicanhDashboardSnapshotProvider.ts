import {
  BrowserEvidenceContentSource,
} from "../content/BrowserEvidenceContentSource";

import type {
  EvidenceContentSnapshot,
} from "../content/EvidenceContentContract";


export interface CouncilBicanhDashboardSnapshotProvider {
  capture(): EvidenceContentSnapshot;
}


export class BrowserCouncilBicanhDashboardSnapshotProvider
  implements CouncilBicanhDashboardSnapshotProvider {

  private readonly source =
    new BrowserEvidenceContentSource();


  capture():
    EvidenceContentSnapshot {

    return this.source.capture();

  }

}