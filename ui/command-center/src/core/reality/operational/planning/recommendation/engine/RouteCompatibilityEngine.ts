export class RouteCompatibilityEngine {


check(

driver:any,

route:any

){


return {


compatible:

driver.routes?.includes(route.id)

?? false


};


}


}

