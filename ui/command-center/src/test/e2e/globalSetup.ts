import {
  startViteE2ERuntime,
  stopViteE2ERuntime,
} from "./ViteE2ERuntime";

export default async function setup() {
  await startViteE2ERuntime();

  return async () => {
    await stopViteE2ERuntime();
  };
}