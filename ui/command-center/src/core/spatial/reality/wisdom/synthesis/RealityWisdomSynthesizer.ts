export class RealityWisdomSynthesizer {


static synthesize(
state:any
){


return {


civilizationId:
state.civilizationId,


wisdomScore:
state.wisdomScore,


guidance:
state.wisdomScore>0.8
?
"advance"
:
state.wisdomScore>0.4
?
"adapt"
:
"observe",


timestamp:
state.timestamp


};


}

}
