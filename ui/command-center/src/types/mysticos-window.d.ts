import type {
  BicanhConsultationResponse,
} from "../core/bicanh/consultation/BicanhConsultationContract";

import type {
  EvidenceContentSnapshot,
} from "../core/bicanh/evidence/content/EvidenceContentContract";


export {};

declare global {

  interface Window {

    __MYSTICOS_COUNCIL_GET_DASHBOARD_SNAPSHOT__:
      () => EvidenceContentSnapshot;

    __MYSTICOS_COUNCIL_CONSULT__:
      (question: string) => Promise<BicanhConsultationResponse>;

  }

}
