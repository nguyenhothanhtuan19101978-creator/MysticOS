/**
 * Mystic Eye Attention Allocation Test
 *
 * MXA-EYE-010.A.2
 */


import {
 AttentionAllocator
}
from "./adaptive/AttentionAllocator";



const allocator =

new AttentionAllocator();



const result =

allocator.allocate([


{

 area:
 "SYSTEM_HEALTH",


 health:
 65


},


{

 area:
 "RUNTIME",


 health:
 100


}



]);



console.log(
"🎯 Mystic Eye Dynamic Attention Allocation"
);



console.log(

JSON.stringify(
result,
null,
2

)

);
