export type FounderInteractionActionType =
  | "CREATE_COMMAND"
  | "UPDATE_MISSION"
  | "REQUEST_OPERATION"
  | "REQUEST_DECISION";


export interface FounderInteractionAction {

  actionId: string;

  type: FounderInteractionActionType;

  target?: string;

  instruction: string;

  createdAt: number;

}

