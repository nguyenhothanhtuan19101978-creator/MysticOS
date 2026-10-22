import { IdentityStatus } from "./IdentityStatus";

export interface Identity {
  id: string;

  name: string;

  symbol: string;

  description: string;

  status: IdentityStatus;
}
