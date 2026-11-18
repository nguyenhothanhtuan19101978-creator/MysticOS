export type SharedNoteId = string;

export interface SharedNote {
  readonly id: SharedNoteId;
  readonly title: string;
  readonly content: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly deletedAt: string | null;
}

export function createSharedNote(
  id: SharedNoteId,
  now: Date = new Date(),
): SharedNote {
  const timestamp = now.toISOString();
  return {
    id,
    title: "Ghi chú mới",
    content: "",
    createdAt: timestamp,
    updatedAt: timestamp,
    deletedAt: null,
  };
}

export function updateSharedNote(
  note: SharedNote,
  changes: Pick<SharedNote, "title" | "content">,
  now: Date = new Date(),
): SharedNote {
  return {
    ...note,
    title: changes.title,
    content: changes.content,
    updatedAt: now.toISOString(),
  };
}

export function setSharedNoteDeleted(
  note: SharedNote,
  deleted: boolean,
  now: Date = new Date(),
): SharedNote {
  return {
    ...note,
    deletedAt: deleted ? now.toISOString() : null,
    updatedAt: now.toISOString(),
  };
}
