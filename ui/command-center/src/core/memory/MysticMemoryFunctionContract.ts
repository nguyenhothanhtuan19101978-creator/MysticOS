export interface MysticMemoryExecutionPath {
  id: string;
  label: string;
  path: readonly string[];
}

export interface MysticMemoryFunctionRecord {
  id: string;

  name: string;

  domain: string;

  description: string;

  syntax: readonly string[];

  executionPaths: readonly MysticMemoryExecutionPath[];

  evidence?: string;
}