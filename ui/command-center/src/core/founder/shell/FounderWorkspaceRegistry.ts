export interface FounderWorkspace {

    id: string;

    name: string;

    active: boolean;
}

export class FounderWorkspaceRegistry {

    private workspaces: FounderWorkspace[] = [];

    register(
        workspace: FounderWorkspace
    ): void {
        this.workspaces.push(workspace);
    }

    list(): FounderWorkspace[] {
        return this.workspaces;
    }
}
