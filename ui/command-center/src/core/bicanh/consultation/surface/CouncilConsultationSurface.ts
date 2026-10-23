import {
  councilConsultationChannelRuntime,
} from "../channel/CouncilConsultationChannelRuntime";


import type {
  CouncilConsultationSurfaceRequest,
  CouncilConsultationSurfaceState,
} from "./CouncilConsultationSurfaceContract";


export class CouncilConsultationSurface {

  private readonly channel =
    councilConsultationChannelRuntime.current();


  private state:
    CouncilConsultationSurfaceState = {

    status:
      "IDLE",

    request:
      null,

    answer:
      null,

    references:
      [],

    grounded:
      false,

    createdAt:
      null,

  };


  async ask(
    request:
      CouncilConsultationSurfaceRequest,
  ):
    Promise<CouncilConsultationSurfaceState> {

    this.state = {

      status:
        "ASKING",

      request,

      answer:
        null,

      references:
        [],

      grounded:
        false,

      createdAt:
        null,

    };


    try {

      const response =
        await this.channel.ask(
          request,
        );


      this.state = {

        status:
          "ANSWERED",

        request,

        answer:
          response.consultation.answer,

        references:
          response.consultation.references,

        grounded:
          response.consultation.grounding.grounded,

        createdAt:
          response.consultation.createdAt,

      };


      return this.state;

    } catch {

      this.state = {

        status:
          "ERROR",

        request,

        answer:
          null,

        references:
          [],

        grounded:
          false,

        createdAt:
          null,

      };


      return this.state;

    }

  }


  current():
    CouncilConsultationSurfaceState {

    return this.state;

  }

}