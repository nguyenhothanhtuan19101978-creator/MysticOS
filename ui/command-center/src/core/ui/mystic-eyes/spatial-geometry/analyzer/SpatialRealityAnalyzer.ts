export class SpatialRealityAnalyzer {


analyze(elements:Array<Record<string, unknown>>){


const hidden =
elements.filter(

element =>

!element.visible

);



const overlaps =
elements.filter(

element =>

element.width === 0
||
element.height === 0

);



return {


totalLayers:
elements.length,


hiddenLayers:
hidden.length,


invalidLayers:
overlaps.length,


status:

hidden.length === 0

?

"SPATIAL_HEALTHY"

:

"SPATIAL_WARNING"


};


}


}

