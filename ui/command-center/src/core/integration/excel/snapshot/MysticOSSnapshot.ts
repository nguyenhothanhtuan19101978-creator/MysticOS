export interface MysticOSSnapshot {
  generatedAt: string;

  domain: string;

  records: Array<
    Record<string, unknown>
  >;
}