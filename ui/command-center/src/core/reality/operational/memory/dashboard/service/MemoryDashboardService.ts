export class MemoryDashboardService {


generate(data:any){


return {


drivers:data.drivers,

routes:data.routes,

exceptions:data.exceptions


};


}


}

