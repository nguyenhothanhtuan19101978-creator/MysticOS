export type MysticCapabilityStatus =
  | "ONLINE"
  | "AVAILABLE"
  | "INITIALIZING"
  | "UNKNOWN";


export interface MysticCapabilityRecord {

  readonly id: string;

  readonly name: string;

  readonly domain: string;

  readonly description: string;

  readonly status: MysticCapabilityStatus;

  readonly evidence?: string;

  readonly registeredAt: string;
}


export interface MysticCapabilityRegistry {

  list():
    readonly MysticCapabilityRecord[];

  register(
    capability: MysticCapabilityRecord,
  ): void;

}