export interface RouteExceptionRecord {


id:string;


routeId:string;


type:string;


oldValue:string;


newValue:string;


reason:string;


status:

| "PENDING"

| "APPROVED"

| "REJECTED";


}

