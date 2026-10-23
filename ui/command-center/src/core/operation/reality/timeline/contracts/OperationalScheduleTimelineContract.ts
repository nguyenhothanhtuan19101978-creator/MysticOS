export interface OperationalScheduleTimelineItem {


    routeId:string;


    routeName:string;


    driver:string;


    startTime:string;


    endTime:string;


}


export interface OperationalScheduleTimeline {


    generatedAt:string;


    items:
        OperationalScheduleTimelineItem[];

}
