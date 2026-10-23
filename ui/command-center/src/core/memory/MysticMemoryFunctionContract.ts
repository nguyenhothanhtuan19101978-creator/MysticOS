export type MysticMemoryEntryType =
  | "FUNCTION"
  | "TOOL"
  | "WORKFLOW";


export interface MysticMemoryExecutionPath {

  id: string;

  label: string;

  path:
    readonly string[];

}


export interface MysticMemoryFunctionRecord {

  id: string;

  name: string;

  domain: string;

  description: string;

  type?:
    MysticMemoryEntryType;


  syntax:
    readonly string[];


  executionPaths:
    readonly MysticMemoryExecutionPath[];


  evidence?:
    string;


  checkpoint?:
    string;


  status?:
    "AVAILABLE"
    | "ONLINE"
    | "UNKNOWN";


  usedBy?:
    readonly string[];


  metadata?:
    Readonly<Record<string, unknown>>;

}