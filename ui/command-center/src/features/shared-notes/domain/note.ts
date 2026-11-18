export type SharedNoteId = string;

export interface SharedNoteImage {
  readonly id: string;
  readonly name: string;
  readonly type: "image/jpeg" | "image/png" | "image/webp" | "image/gif";
  readonly size: number;
  readonly blob: Blob;
  readonly createdAt: string;
}

export interface SharedNote {
  readonly id: SharedNoteId;
  readonly title: string;
  readonly content: string;
  readonly images: readonly SharedNoteImage[];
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
    images: [],
    createdAt: timestamp,
    updatedAt: timestamp,
    deletedAt: null,
  };
}

export function updateSharedNote(
  note: SharedNote,
  changes: Pick<SharedNote, "title" | "content" | "images">,
  now: Date = new Date(),
): SharedNote {
  return {
    ...note,
    title: changes.title,
    content: changes.content,
    images: changes.images,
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
