export interface MysticFocusEvent {
  target: string;
  reason:
    | "user"
    | "camera"
    | "attention";
}
