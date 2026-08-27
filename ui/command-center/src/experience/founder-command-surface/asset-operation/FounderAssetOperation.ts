import type { FounderAssetCommand,
} from "./FounderAssetCommand";


export interface FounderAssetOperationResult {

  accepted: boolean;

  message: string;

}



export class FounderAssetOperation {


  createCommand(
    assetId: string,
    action:
      FounderAssetCommand["action"]
  ): FounderAssetCommand {


    return {

      assetId,

      action,

      createdAt:
        Date.now(),

    };

  }



  processIntent(
    command: FounderAssetCommand
  ): FounderAssetOperationResult {


    return {

      accepted: true,

      message:
        `Asset command prepared: ${command.action}`,

    };

  }

}


