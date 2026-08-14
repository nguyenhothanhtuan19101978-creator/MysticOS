export type MemoryRiskLevel =

| "LOW"

| "MEDIUM"

| "HIGH";



export interface MemoryRiskIndicator {


entityId:string;


risk:MemoryRiskLevel;


reason:string;


}

