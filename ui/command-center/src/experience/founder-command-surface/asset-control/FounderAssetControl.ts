import type {
  FounderAssetControlState,
} from "./FounderAssetControlState";


export interface FounderAssetCommand {

  assetId: string;

  operation: string;

}


export class FounderAssetControl {

  private state: FounderAssetControlState;


  constructor(
    state: FounderAssetControlState
  ) {

    this.state = state;

  }


  getState(): FounderAssetControlState {

    return this.state;

  }


  createAssetCommand(
    operation: string
  ): FounderAssetCommand {

    this.state = {
      ...this.state,
      status: "COMMAND_CREATED",
      updatedAt: Date.now(),
    };


    return {

      assetId:
        this.state.assetId,

      operation,

    };

  }


  prepareExecution(): void {

    this.state = {
      ...this.state,
      status: "WAITING_EXECUTION",
      updatedAt: Date.now(),
    };

  }


  complete(): void {

    this.state = {
      ...this.state,
      status: "COMPLETED",
      updatedAt: Date.now(),
    };

  }

}