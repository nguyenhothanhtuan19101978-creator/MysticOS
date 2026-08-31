import {
  CouncilConsultationChannel,
} from "./CouncilConsultationChannel";


export class CouncilConsultationChannelRuntime {

  private readonly channel =
    new CouncilConsultationChannel();


  private started =
    false;


  start():
    CouncilConsultationChannel {

    if (!this.started) {

      this.channel.register();

      this.started =
        true;

    }


    return this.channel;

  }


  current():
    CouncilConsultationChannel {

    return this.channel;

  }


  isStarted():
    boolean {

    return this.started;

  }

}


export const councilConsultationChannelRuntime =
  new CouncilConsultationChannelRuntime();