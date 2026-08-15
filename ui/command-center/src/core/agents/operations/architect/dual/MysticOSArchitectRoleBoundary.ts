import type {
    MysticOSArchitectAuthority,
    MysticOSArchitectRole
} from "./MysticOSArchitectRole";

export class MysticOSArchitectRoleBoundary {

    canPerform(
        role:MysticOSArchitectRole,
        authority:MysticOSArchitectAuthority
    ):boolean {

        if (
            role === "PROPOSER"
        ){

            return [
                "OBSERVE",
                "PROPOSE",
                "RECOMMEND"
            ].includes(
                authority
            );

        }

        if (
            role === "CHALLENGER"
        ){

            return [
                "OBSERVE",
                "CHALLENGE",
                "RECOMMEND"
            ].includes(
                authority
            );

        }

        return false;

    }

    cannotPerform(
        role:MysticOSArchitectRole,
        authority:MysticOSArchitectAuthority
    ):boolean {

        return !this.canPerform(
            role,
            authority
        );

    }

}
