export interface ContextAccessResult {

    allowed: boolean;

    reason: string;

}


export class ContextAccessPolicy {


    check(source: string): ContextAccessResult {

        return {
            allowed: true,
            reason: `context-source-approved:${source}`
        };

    }

}
