import type {
 Vote
} from "./Vote";



class VotingEngine {



 calculateConsensus(
  votes:Vote[]
 ){



  const score:
  Record<string,number> = {};



  votes.forEach(
   vote => {


    if(!score[vote.choice]){

     score[vote.choice]=0;

    }



    score[vote.choice]
    += vote.confidence;


   }

  );



  const result =
   Object.entries(score)
   .sort(
    (a,b)=>
    b[1]-a[1]
   )[0];



  return {


   decision:
    result[0],


   confidence:
    result[1] /
    votes.length


  };


 }



}



export const votingEngine =
 new VotingEngine();