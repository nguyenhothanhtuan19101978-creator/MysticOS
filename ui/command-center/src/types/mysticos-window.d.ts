export {};

declare global {
  interface Window {
    __MYSTICOS_COUNCIL_GET_DASHBOARD_SNAPSHOT__:
      () => unknown;

    __MYSTICOS_COUNCIL_CONSULT__:
      (question: string) => unknown;
  }
}
