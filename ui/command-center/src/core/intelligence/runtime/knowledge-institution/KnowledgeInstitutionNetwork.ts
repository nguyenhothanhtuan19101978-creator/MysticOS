import type { KnowledgeInstitution } from "./contracts/KnowledgeInstitutionContract";
import type { KnowledgeInstitutionMembership } from "./contracts/KnowledgeInstitutionMembershipContract";
import type {
    KnowledgeInstitutionRelationship,
    KnowledgeInstitutionRelationshipType
} from "./contracts/KnowledgeInstitutionRelationshipContract";
import type {
    KnowledgeInstitutionNetworkContract,
    KnowledgeInstitutionNetworkStatus
} from "./contracts/KnowledgeInstitutionNetworkContract";

export class KnowledgeInstitutionNetwork
    implements KnowledgeInstitutionNetworkContract {

    private readonly institutionRegistry = new Map<
        string,
        KnowledgeInstitution
    >();

    private readonly membershipRegistry = new Map<
        string,
        KnowledgeInstitutionMembership
    >();

    private readonly relationshipRegistry = new Map<
        string,
        KnowledgeInstitutionRelationship
    >();

    registerInstitution(
        institution: KnowledgeInstitution
    ): KnowledgeInstitution {

        if (!institution.institutionId.trim()) {
            throw new Error("institutionId must not be empty");
        }

        if (!institution.name.trim()) {
            throw new Error("institution name must not be empty");
        }

        if (!this.institutionRegistry.has(institution.institutionId)) {
            this.institutionRegistry.set(
                institution.institutionId,
                institution
            );
        }

        return institution;
    }

    findInstitution(
        institutionId: string
    ): KnowledgeInstitution | undefined {

        return this.institutionRegistry.get(institutionId);
    }

    removeInstitution(
        institutionId: string
    ): boolean {

        const removed =
            this.institutionRegistry.delete(institutionId);

        if (!removed) {
            return false;
        }

        for (const [id, membership] of this.membershipRegistry) {
            if (membership.institutionId === institutionId) {
                this.membershipRegistry.delete(id);
            }
        }

        for (const [id, relationship] of this.relationshipRegistry) {
            if (
                relationship.sourceInstitutionId === institutionId ||
                relationship.targetInstitutionId === institutionId
            ) {
                this.relationshipRegistry.delete(id);
            }
        }

        return true;
    }

    addMembership(
        membership: KnowledgeInstitutionMembership
    ): KnowledgeInstitutionMembership {

        if (!this.institutionRegistry.has(membership.institutionId)) {
            throw new Error(
                `Unknown institution: ${membership.institutionId}`
            );
        }

        if (!membership.agentId.trim()) {
            throw new Error("agentId must not be empty");
        }

        if (!this.membershipRegistry.has(membership.membershipId)) {
            this.membershipRegistry.set(
                membership.membershipId,
                membership
            );
        }

        return membership;
    }

    removeMembership(
        membershipId: string
    ): boolean {

        return this.membershipRegistry.delete(membershipId);
    }

    membersOf(
        institutionId: string
    ): KnowledgeInstitutionMembership[] {

        return [...this.membershipRegistry.values()]
            .filter(
                membership =>
                    membership.institutionId === institutionId
            );
    }

    institutionsOfAgent(
        agentId: string
    ): KnowledgeInstitution[] {

        const institutionIds = new Set(
            [...this.membershipRegistry.values()]
                .filter(
                    membership =>
                        membership.agentId === agentId &&
                        membership.active
                )
                .map(
                    membership =>
                        membership.institutionId
                )
        );

        return [...institutionIds]
            .map(
                institutionId =>
                    this.institutionRegistry.get(institutionId)
            )
            .filter(
                (
                    institution
                ): institution is KnowledgeInstitution =>
                    institution !== undefined
            );
    }

    connectInstitutions(
        relationship: KnowledgeInstitutionRelationship
    ): KnowledgeInstitutionRelationship {

        if (
            relationship.sourceInstitutionId ===
            relationship.targetInstitutionId
        ) {
            throw new Error(
                "Institution relationship cannot be self-referential"
            );
        }

        if (!this.institutionRegistry.has(
            relationship.sourceInstitutionId
        )) {
            throw new Error(
                `Unknown source institution: ${relationship.sourceInstitutionId}`
            );
        }

        if (!this.institutionRegistry.has(
            relationship.targetInstitutionId
        )) {
            throw new Error(
                `Unknown target institution: ${relationship.targetInstitutionId}`
            );
        }

        if (
            relationship.confidence < 0 ||
            relationship.confidence > 1
        ) {
            throw new Error(
                "Relationship confidence must be between 0 and 1"
            );
        }

        if (!this.relationshipRegistry.has(
            relationship.relationshipId
        )) {
            this.relationshipRegistry.set(
                relationship.relationshipId,
                relationship
            );
        }

        return relationship;
    }

    findRelationship(
        relationshipId: string
    ): KnowledgeInstitutionRelationship | undefined {

        return this.relationshipRegistry.get(
            relationshipId
        );
    }

    relationshipsOf(
        institutionId: string
    ): KnowledgeInstitutionRelationship[] {

        return [...this.relationshipRegistry.values()]
            .filter(
                relationship =>
                    relationship.sourceInstitutionId === institutionId ||
                    relationship.targetInstitutionId === institutionId
            );
    }

    institutions(): KnowledgeInstitution[] {

        return [...this.institutionRegistry.values()];
    }

    status(): KnowledgeInstitutionNetworkStatus {

        const institutions =
            this.institutions();

        const activeInstitutions =
            institutions.filter(
                institution =>
                    institution.status === "ACTIVE"
            ).length;

        const domains = new Set(
            institutions.flatMap(
                institution =>
                    institution.knowledgeDomains
            )
        );

        const connectedInstitutions =
            new Set<string>();

        for (const relationship of this.relationshipRegistry.values()) {
            connectedInstitutions.add(
                relationship.sourceInstitutionId
            );

            connectedInstitutions.add(
                relationship.targetInstitutionId
            );
        }

        return {
            institutions: institutions.length,
            activeInstitutions,
            memberships: this.membershipRegistry.size,
            relationships: this.relationshipRegistry.size,
            knowledgeDomains: domains.size,
            connectedInstitutions: connectedInstitutions.size,
            timestamp: Date.now()
        };
    }
}

export const knowledgeInstitutionNetwork =
    new KnowledgeInstitutionNetwork();
