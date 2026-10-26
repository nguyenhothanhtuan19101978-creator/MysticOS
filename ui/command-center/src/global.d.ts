import type {
  BicanhConsultationResponse,
} from "./core/bicanh/consultation/BicanhConsultationContract";

export {};

declare global {
  interface Window {
    __MYSTICOS_COUNCIL_GET_DASHBOARD_SNAPSHOT__?: () => unknown;
    __MYSTICOS_COUNCIL_CONSULT__?: (
      question: string,
    ) => Promise<BicanhConsultationResponse>;
  }
}