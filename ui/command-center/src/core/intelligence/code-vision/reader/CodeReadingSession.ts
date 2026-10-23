import type {
    CodeSymbol
}
from "./CodeSymbol";


import type {
    CodeMeaning
}
from "./CodeMeaning";



export interface CodeReadingSession {


    file:string;


    symbols:CodeSymbol[];


    meaning:CodeMeaning;


    warnings:string[];


}