export type RealmActivityState = "DORMANT" | "AWAKENING" | "ACTIVE" | "FLOWING";

export interface RealmEnergyState {
  realmId: string;

  energy: number;

  activity: RealmActivityState;

  flow: string;
}

export const RealmEnergyStates: RealmEnergyState[] = [
  {
    realmId: "founder",
    energy: 100,
    activity: "ACTIVE",
    flow: "Founder Intent",
  },

  {
    realmId: "intelligence",
    energy: 80,
    activity: "FLOWING",
    flow: "Learning",
  },

  {
    realmId: "memory",
    energy: 90,
    activity: "FLOWING",
    flow: "Recall",
  },

  {
    realmId: "evolution",
    energy: 20,
    activity: "DORMANT",
    flow: "Future",
  },
];
