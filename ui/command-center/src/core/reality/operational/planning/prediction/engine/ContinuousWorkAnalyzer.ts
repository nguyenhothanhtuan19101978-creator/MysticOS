export class ContinuousWorkAnalyzer {


calculate(

continuousDays:number

){


if(continuousDays>25){

return "HIGH";

}


if(continuousDays>20){

return "WARNING";

}


if(continuousDays>14){

return "MONITOR";

}


return "LOW";


}


}

