import type { DoctorIssue } from "./DoctorTypes";

export class BuildReport {

    private issues: DoctorIssue[] = [];

    add(issue: DoctorIssue) {

        this.issues.push(issue);

    }

    getIssues() {

        return this.issues;

    }

    passed() {

        return this.issues.every(

            issue => issue.level !== "error"

        );

    }

}