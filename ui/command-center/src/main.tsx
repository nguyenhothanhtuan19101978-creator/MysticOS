import {
    createRoot
} from "react-dom/client";

import "./index.css";
import "./App.css";

import App from "./App";

import {
    MysticOSApplicationBootstrap
} from "./composition/MysticOSApplicationBootstrap";


const rootElement = document.getElementById("root");


if(!rootElement){

    throw new Error(
        "MysticOS root element not found"
    );

}


async function start(){

    await MysticOSApplicationBootstrap();


    createRoot(rootElement)
        .render(
            <App />
        );

}


start();
