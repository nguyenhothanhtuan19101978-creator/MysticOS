import type {
  CouncilEvidenceRetrievalMemoryEntry,
  CouncilEvidenceRetrievalMemoryStore,
} from "./CouncilEvidenceRetrievalMemoryContract";


export class DefaultCouncilEvidenceRetrievalMemoryStore
implements CouncilEvidenceRetrievalMemoryStore {


private entries:
CouncilEvidenceRetrievalMemoryEntry[] =
[];



remember(
 entry:
 CouncilEvidenceRetrievalMemoryEntry,
):void {

 this.entries.push(entry);

}



list(){

 return [
   ...this.entries,
 ];

}


}