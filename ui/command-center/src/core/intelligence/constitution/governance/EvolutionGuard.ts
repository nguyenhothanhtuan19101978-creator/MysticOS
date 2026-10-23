export class EvolutionGuard {

 validate(){

  return {
   protected:true,
   message:
    "Evolution must preserve founder constitution"
  };

 }

}
