export class VisualRealityValidator {


validate(snapshot:{ visible: boolean }){


const issues=[];



if(!snapshot.visible){

issues.push(
"Screen not visible"
);

}



return {


snapshot,


issues,


status:

issues.length===0

?

"PASS"

:

"WARNING"


};


}


}

