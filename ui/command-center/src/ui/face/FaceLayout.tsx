import type {
 ReactNode
}
from "react";


interface FaceLayoutProps {

 children:ReactNode;

}


export function FaceLayout(
 {
  children
 }:FaceLayoutProps
){

 return (

  <main
   style={{

    minHeight:"100vh",

    background:
      "#050816",

    color:
      "#FFFFFF",

    display:
      "flex",

    flexDirection:
      "column"

   }}
  >

   {children}

  </main>

 );

}