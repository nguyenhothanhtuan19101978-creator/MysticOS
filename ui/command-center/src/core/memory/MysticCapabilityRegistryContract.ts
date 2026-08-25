export type MysticCapabilityStatus =
  | "ONLINE"
  | "AVAILABLE"
  | "INITIALIZING"
  | "UNKNOWN";


export interface MysticCapabilityRecord {

  readonly id: string;

  /**
   * Human-readable function name.
   */
  readonly name: string;

  /**
   * MysticOS functional domain.
   */
  readonly domain: string;

  /**
   * What the function does.
   */
  readonly description: string;

  /**
   * Current availability state.
   */
  readonly status: MysticCapabilityStatus;

  /**
   * Exact syntax used to invoke the function.
   *
   * This is the user/system-facing command syntax,
   * not a descriptive label.
   */
  readonly syntax: string;

  /**
   * Concrete execution path inside MysticOS.
   *
   * This identifies where the capability is actually
   * implemented or routed.
   */
  readonly executionPath: string;

  /**
   * Optional evidence or verification reference.
   */
  readonly evidence?: string;

  /**
   * Registration origin.
   */
  readonly registeredAt: string;
}


export interface MysticCapabilityRegistry {

  list():
    readonly MysticCapabilityRecord[];

  register(
    capability: MysticCapabilityRecord,
  ): void;

}