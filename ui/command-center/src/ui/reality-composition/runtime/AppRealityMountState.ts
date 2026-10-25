export interface AppRealityMountState {
  mounted: boolean;

  runtime: "ACTIVE" | "INACTIVE";
}

export function createAppRealityMount() {
  return {
    mounted: true,

    runtime: "ACTIVE",
  };
}
