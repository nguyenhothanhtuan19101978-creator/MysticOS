import type {
  StrategicInsight
} from "./InsightType";


class InsightRegistry {


  private insights: StrategicInsight[] = [];



  register(
    insight: StrategicInsight
  ){

    this.insights.push(
      insight
    );


    console.log(
      "💡 Insight Registered:",
      insight.title
    );

  }



  getAll(){

    return this.insights;

  }



  getByType(
    type:string
  ){

    return this.insights.filter(
      insight =>
      insight.type === type
    );

  }


}



export const insightRegistry =
 new InsightRegistry();