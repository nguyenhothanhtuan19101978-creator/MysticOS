/**
 * MCK-SPACE-010.2
 *
 * Founder Spatial View Provider Test
 */


import {
FounderSpatialViewProvider
}
from "../FounderSpatialViewProvider";



const provider =
new FounderSpatialViewProvider({

    focusMode:
        "overview"

});



const view =
provider.provide();



if(
view.viewId !==
"founder-spatial-view"
){

throw new Error(
"View identity failed"
);

}



if(
view.focusMode !==
"overview"
){

throw new Error(
"Focus mode failed"
);

}



if(
view.state !==
"active"
){

throw new Error(
"View state failed"
);

}



console.log(
"FounderSpatialViewProviderTest PASS",
view
);
