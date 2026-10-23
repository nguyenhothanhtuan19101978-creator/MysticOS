export class VisualRealityValidator {


validate(snapshot:any){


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

