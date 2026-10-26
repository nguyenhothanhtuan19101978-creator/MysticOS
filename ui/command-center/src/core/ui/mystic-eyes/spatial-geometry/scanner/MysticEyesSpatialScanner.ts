export class MysticEyesSpatialScanner {


scan(){


const elements =

Array.from(

document.querySelectorAll(

"[data-mysticos-layer]"

)

);



return elements.map(

    (element: HTMLElement)=>{


const rect =
element.getBoundingClientRect();



const style =
window.getComputedStyle(
element
);



return {


selector:
element.dataset.mysticosLayer,


x:
rect.x,


y:
rect.y,


width:
rect.width,


height:
rect.height,


visible:

style.display !== "none"
&&
style.visibility !== "hidden",


zIndex:
style.zIndex


};


}


);



}


}

