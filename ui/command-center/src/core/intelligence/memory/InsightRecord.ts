// src/core/intelligence/memory/InsightRecord.ts


import type {

    RuntimeInsight

} from "../RuntimeInsight";




export interface InsightRecord
extends RuntimeInsight {


    createdAt:number;


    accessed:number;


    status:
        | "new"
        | "reviewed"
        | "resolved";



}