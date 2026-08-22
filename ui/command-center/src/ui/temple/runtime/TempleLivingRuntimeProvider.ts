import type {
    TempleLivingRuntime
}
from "./TempleLivingRuntimeBinding";


export interface TempleLivingRuntimeProvider {

    getRuntime():
    TempleLivingRuntime;

}