export type FutureRealmStatus = "UNKNOWN" | "PREDICTED" | "DISCOVERED";

export interface FutureRealm {
  id: string;

  name: string;

  probability: number;

  status: FutureRealmStatus;
}

export const FutureRealms: FutureRealm[] = [
  {
    id: "future-alpha",

    name: "âœ¦ Unknown Civilization Alpha",

    probability: 70,

    status: "PREDICTED",
  },

  {
    id: "future-beta",

    name: "âœ§ Evolution Gateway Beta",

    probability: 45,

    status: "UNKNOWN",
  },
];
