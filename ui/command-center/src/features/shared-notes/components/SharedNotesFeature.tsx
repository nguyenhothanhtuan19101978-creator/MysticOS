import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SharedNote, SharedNoteImage } from "../domain/note";
import { sharedNotesRepository } from "../local/sharedNotesRepository";
import {
  sharedNotesConflictRepository,
  type NoteConflictResolutionChoice,
} from "../local/sharedNotesConflictRepository";
import { SharedNotesConflictReview } from "./SharedNotesConflictReview";
import "./shared-notes.css";

type NoteFilter = "active" | "deleted";

export function SharedNotesFeature() {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState<SharedNote[]>([]);
  const [conflicts, setConflicts] = useState<
    Awaited<ReturnType<typeof sharedNotesConflictRepository.listAllUnresolved>>
  >([]);
  const [activeConflictId, setActiveConflictId] = useState<string | null>(null);
  const [resolvingConflict, setResolvingConflict] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<NoteFilter>("active");
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState("Chỉ lưu trên máy này");
  const [error, setError] = useState("");
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const [imagePreviewErrors, setImagePreviewErrors] = useState<
    Record<string, string>
  >({});
  const [activeImageId, setActiveImageId] = useState<string | null>(null);
  const [imageZoom, setImageZoom] = useState(1);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const visibleNotes = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return notes.filter((note) => {
      if (filter === "active" && note.deletedAt) return false;
      if (filter === "deleted" && !note.deletedAt) return false;
      return (
        !query ||
        note.title.toLocaleLowerCase().includes(query) ||
        note.content.toLocaleLowerCase().includes(query)
      );
    });
  }, [filter, notes, search]);

  const selectedNote = notes.find(
    (note) =>
      note.id === selectedId &&
      (filter === "deleted" ? Boolean(note.deletedAt) : !note.deletedAt),
  );
  const activeConflict =
    conflicts.find((conflict) => conflict.conflictId === activeConflictId) ??
    null;

  const refresh = useCallback(
    async (preferredId?: string | null, filterOverride?: NoteFilter) => {
      try {
        const [next, nextConflicts] = await Promise.all([
          sharedNotesRepository.list(),
          sharedNotesConflictRepository.listAllUnresolved(),
        ]);
        setConflicts(nextConflicts);
        if (
          activeConflictId &&
          !nextConflicts.some((item) => item.conflictId === activeConflictId)
        ) {
          setActiveConflictId(null);
        }
        const activeFilter = filterOverride ?? filter;
        setNotes(next);
        const candidate = preferredId === undefined ? selectedId : preferredId;
        const match = candidate
          ? next.find(
              (note) =>
                note.id === candidate &&
                (activeFilter === "deleted"
                  ? Boolean(note.deletedAt)
                  : !note.deletedAt),
            )
          : undefined;
        const first = next.find((note) =>
          activeFilter === "deleted"
            ? Boolean(note.deletedAt)
            : !note.deletedAt,
        );
        const chosen = match ?? first ?? null;
        setSelectedId(chosen?.id ?? null);
        setTitle(chosen?.title ?? "");
        setContent(chosen?.content ?? "");
        setError("");
      } catch (cause) {
        setError(
          cause instanceof Error ? cause.message : "Không thể tải ghi chú.",
        );
      }
    },
    [activeConflictId, filter, selectedId],
  );

  useEffect(() => {
    if (!open) {
      launcherRef.current?.focus();
      return;
    }

    let cancelled = false;

    queueMicrotask(() => {
      if (!cancelled) {
        void refresh();
      }
    });

    titleInputRef.current?.focus();

    return () => {
      cancelled = true;
    };
  }, [open, refresh]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (activeImageId) {
        if (event.key === "Escape") {
          event.preventDefault();
          setActiveImageId(null);
          return;
        }
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          const images = selectedNote?.images ?? [];
          const index = images.findIndex((image) => image.id === activeImageId);
          if (images.length > 1 && index >= 0) {
            const next =
              (index + (event.key === "ArrowRight" ? 1 : -1) + images.length) %
              images.length;
            setActiveImageId(images[next].id);
            setImageZoom(1);
          }
          return;
        }
      }
      if (event.key === "Escape") {
        event.preventDefault();
        setActiveImageId(null);
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeImageId, open, selectedNote?.images]);

  useEffect(() => {
    let cancelled = false;
    const readers: FileReader[] = [];

    (selectedNote?.images ?? []).forEach((image) => {
      if (!(image.blob instanceof Blob)) return;

      const reader = new FileReader();
      readers.push(reader);
      reader.onload = () => {
        if (cancelled) return;
        if (typeof reader.result === "string") {
          setImageUrls((current) => ({
            ...current,
            [image.id]: reader.result as string,
          }));
        } else {
          setImagePreviewErrors((current) => ({
            ...current,
            [image.id]: "Không tạo được ảnh xem trước.",
          }));
        }
      };
      reader.onerror = () => {
        if (cancelled) return;
        setImagePreviewErrors((current) => ({
          ...current,
          [image.id]: "Trình duyệt không đọc được dữ liệu ảnh đã lưu.",
        }));
      };
      reader.readAsDataURL(image.blob);
    });

    return () => {
      cancelled = true;
      readers.forEach((reader) => {
        if (reader.readyState === FileReader.LOADING) reader.abort();
      });
    };
  }, [selectedNote?.id, selectedNote?.images]);

  async function createNote() {
    try {
      const note = await sharedNotesRepository.create();
      setFilter("active");
      await refresh(note.id, "active");
      setStatus("Đã lưu trên máy này");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không thể tạo ghi chú.",
      );
    }
  }

  async function saveSelected() {
    if (!selectedId || !selectedNote) return;
    try {
      const updated = await sharedNotesRepository.update(selectedId, {
        title: title.trim() || "Không có tiêu đề",
        content,
      });
      setNotes((current) =>
        current.map((note) => (note.id === updated.id ? updated : note)),
      );
      setStatus("Đã lưu trên máy này");
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không thể lưu ghi chú.",
      );
    }
  }

  async function addImages(files: FileList | null) {
    if (!files?.length || !selectedId) return;
    try {
      const updated = await sharedNotesRepository.addImages(
        selectedId,
        Array.from(files),
      );
      setNotes((current) =>
        current.map((note) => (note.id === updated.id ? updated : note)),
      );
      setStatus("Đã lưu ảnh trên máy này");
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không thể thêm hình ảnh.",
      );
    } finally {
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  }

  async function removeImage(image: SharedNoteImage) {
    if (!selectedId) return;
    try {
      const updated = await sharedNotesRepository.removeImage(
        selectedId,
        image.id,
      );
      setNotes((current) =>
        current.map((note) => (note.id === updated.id ? updated : note)),
      );
      setStatus("Đã xóa ảnh khỏi ghi chú");
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không thể xóa hình ảnh.",
      );
    }
  }

  async function resolveActiveConflict(
    choice: NoteConflictResolutionChoice,
    manualCandidate?: { title: string; content: string },
  ) {
    if (!activeConflict) return;
    setResolvingConflict(true);
    try {
      const result = await sharedNotesConflictRepository.resolveConflict({
        conflictId: activeConflict.conflictId,
        choice,
        ...(manualCandidate ? { manualCandidate } : {}),
      });
      setStatus(
        choice === "ACCEPT_REMOTE"
          ? "Đã chọn bản Hub"
          : choice === "KEEP_LOCAL"
            ? "Đã giữ bản trên máy"
            : "Đã lưu bản hợp nhất",
      );
      setActiveConflictId(null);
      await refresh(result.note.id);
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Không thể giải quyết xung đột.",
      );
    } finally {
      setResolvingConflict(false);
    }
  }

  async function toggleDeleted(note: SharedNote, deleted: boolean) {
    try {
      await sharedNotesRepository.setDeleted(note.id, deleted);
      await refresh(null);
      setStatus(deleted ? "Đã chuyển vào mục Đã xóa" : "Đã khôi phục ghi chú");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không thể cập nhật ghi chú.",
      );
    }
  }

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        className="shared-notes-launcher"
        aria-label="Mở Ghi Chú Chung"
        onClick={() => setOpen(true)}
      >
        <span aria-hidden="true">✎</span>
        <span>Ghi Chú Chung</span>
      </button>

      {open && (
        <div className="shared-notes-backdrop" data-shared-notes-overlay="true">
          <section
            className="shared-notes-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="shared-notes-heading"
          >
            <header className="shared-notes-header">
              <div>
                <p className="shared-notes-eyebrow">
                  MYSTICOS · LOCAL WORKSPACE
                </p>
                <h1 id="shared-notes-heading">Ghi Chú Chung</h1>
                <p className="shared-notes-subtitle">
                  Ghi chú và hình ảnh được lưu cục bộ trên thiết bị này.
                </p>
              </div>
              <div className="shared-notes-header-actions">
                <span className="shared-notes-local-state">
                  <i /> {status}
                </span>
                <button
                  type="button"
                  className="shared-notes-icon-button"
                  aria-label="Đóng Ghi Chú Chung"
                  onClick={() => {
                    setActiveImageId(null);
                    setOpen(false);
                  }}
                >
                  ×
                </button>
              </div>
            </header>

            <div className="shared-notes-workspace">
              <aside
                className="shared-notes-list-pane"
                aria-label="Danh sách ghi chú"
              >
                <button
                  type="button"
                  className="shared-notes-primary-button"
                  onClick={() => void createNote()}
                >
                  ＋ Ghi chú mới
                </button>
                <input
                  className="shared-notes-search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Tìm trong ghi chú…"
                  aria-label="Tìm ghi chú"
                />
                <div className="shared-notes-filters" aria-label="Lọc ghi chú">
                  <button
                    type="button"
                    aria-pressed={filter === "active"}
                    onClick={() => {
                      setFilter("active");
                      setSelectedId(null);
                      setTitle("");
                      setContent("");
                    }}
                  >
                    Đang dùng
                  </button>
                  <button
                    type="button"
                    aria-pressed={filter === "deleted"}
                    onClick={() => {
                      setFilter("deleted");
                      setSelectedId(null);
                      setTitle("");
                      setContent("");
                    }}
                  >
                    Đã xóa
                  </button>
                </div>
                {conflicts.length > 0 && (
                  <div
                    className="shared-notes-conflict-list"
                    aria-label="Xung đột cần giải quyết"
                  >
                    <strong>{conflicts.length} xung đột cần xử lý</strong>
                    {conflicts.map((conflict) => (
                      <button
                        key={conflict.conflictId}
                        type="button"
                        aria-pressed={activeConflictId === conflict.conflictId}
                        onClick={() => setActiveConflictId(conflict.conflictId)}
                      >
                        {conflict.localCandidate.title ||
                          "Ghi chú không tiêu đề"}
                        <small>
                          Local · Hub v{conflict.remoteServerVersion}
                        </small>
                      </button>
                    ))}
                  </div>
                )}
                <div className="shared-notes-items">
                  {visibleNotes.map((note) => (
                    <button
                      type="button"
                      key={note.id}
                      className={
                        note.id === selectedId
                          ? "shared-notes-item is-selected"
                          : "shared-notes-item"
                      }
                      onClick={() => {
                        setSelectedId(note.id);
                        setTitle(note.title);
                        setContent(note.content);
                      }}
                    >
                      <strong>{note.title || "Không có tiêu đề"}</strong>
                      <span>
                        {note.content.trim().slice(0, 72) ||
                          (note.images.length
                            ? `${note.images.length} hình ảnh`
                            : "Chưa có nội dung")}
                      </span>
                      <small>{new Date(note.updatedAt).toLocaleString()}</small>
                    </button>
                  ))}
                  {visibleNotes.length === 0 && (
                    <p className="shared-notes-empty">
                      Chưa có ghi chú trong mục này.
                    </p>
                  )}
                </div>
              </aside>

              <main className="shared-notes-editor">
                {activeConflict ? (
                  <SharedNotesConflictReview
                    key={`${activeConflict.conflictId}:${activeConflict.localCandidate.title}:${activeConflict.localCandidate.content}`}
                    conflict={activeConflict}
                    busy={resolvingConflict}
                    onResolve={(choice, candidate) =>
                      void resolveActiveConflict(choice, candidate)
                    }
                    onCancel={() => setActiveConflictId(null)}
                  />
                ) : selectedNote ? (
                  <>
                    <label htmlFor="shared-note-title">Tiêu đề</label>
                    <input
                      ref={titleInputRef}
                      id="shared-note-title"
                      className="shared-notes-title-input"
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      onBlur={() => void saveSelected()}
                    />
                    <div className="shared-notes-image-toolbar">
                      <button
                        type="button"
                        className="shared-notes-secondary-button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => imageInputRef.current?.click()}
                      >
                        ＋ Thêm hình ảnh
                      </button>
                      <span>
                        JPG, PNG, WEBP, GIF · tối đa 8 MB/ảnh · tối đa 8 ảnh
                      </span>
                      <input
                        ref={imageInputRef}
                        className="shared-notes-file-input"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        multiple
                        aria-label="Chọn hình ảnh từ máy tính"
                        onChange={(event) => void addImages(event.target.files)}
                      />
                    </div>
                    <section
                      className="shared-notes-attachments"
                      aria-label="Khu vực hình ảnh đính kèm"
                    >
                      <div className="shared-notes-attachments-heading">
                        <strong>Hình ảnh đính kèm</strong>
                        <span>{selectedNote.images.length} ảnh</span>
                      </div>
                      {selectedNote.images.length > 0 ? (
                        <div className="shared-notes-image-grid">
                          {selectedNote.images.map((image) => (
                            <figure
                              className="shared-notes-image-card"
                              key={image.id}
                            >
                              {imageUrls[image.id] ? (
                                <button
                                  type="button"
                                  className="shared-notes-image-open"
                                  aria-label={`Xem ảnh ${image.name}`}
                                  onClick={() => {
                                    setActiveImageId(image.id);
                                    setImageZoom(1);
                                  }}
                                >
                                  <img
                                    src={imageUrls[image.id]}
                                    alt={image.name}
                                  />
                                </button>
                              ) : (
                                <div
                                  className="shared-notes-image-placeholder"
                                  role="status"
                                >
                                  {imagePreviewErrors[image.id] ??
                                    (!(image.blob instanceof Blob)
                                      ? "Dữ liệu ảnh đã lưu không đọc được."
                                      : "Đang tạo ảnh xem trước…")}
                                </div>
                              )}
                              <figcaption title={image.name}>
                                {image.name}
                              </figcaption>
                              <button
                                type="button"
                                aria-label={`Xóa ảnh ${image.name}`}
                                onClick={() => void removeImage(image)}
                              >
                                ×
                              </button>
                            </figure>
                          ))}
                        </div>
                      ) : (
                        <p className="shared-notes-attachments-empty">
                          Chưa có ảnh trong ghi chú này. Chọn “＋ Thêm hình ảnh”
                          để đính kèm.
                        </p>
                      )}
                    </section>
                    <label htmlFor="shared-note-content">Nội dung</label>
                    <textarea
                      id="shared-note-content"
                      className="shared-notes-content-input"
                      value={content}
                      onChange={(event) => setContent(event.target.value)}
                      onBlur={() => void saveSelected()}
                      placeholder="Bắt đầu viết ghi chú…"
                    />
                    <footer className="shared-notes-editor-footer">
                      <span>{status}</span>
                      {filter === "deleted" ? (
                        <button
                          type="button"
                          className="shared-notes-secondary-button"
                          onClick={() =>
                            void toggleDeleted(selectedNote, false)
                          }
                        >
                          Khôi phục
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="shared-notes-danger-button"
                          onClick={() => void toggleDeleted(selectedNote, true)}
                        >
                          Chuyển vào Đã xóa
                        </button>
                      )}
                    </footer>
                  </>
                ) : (
                  <div className="shared-notes-no-selection">
                    <span aria-hidden="true">✧</span>
                    <h2>Không gian ghi chú của bạn</h2>
                    <p>Tạo ghi chú đầu tiên để bắt đầu.</p>
                  </div>
                )}
              </main>

              <aside className="shared-notes-sync-pane">
                <p className="shared-notes-eyebrow">TRẠNG THÁI</p>
                <div className="shared-notes-sync-indicator">
                  <i /> Lưu cục bộ
                </div>
                <p>Hub đồng bộ chưa được kết nối.</p>
                <p className="shared-notes-security-note">
                  Bản Pilot hiện chỉ lưu trên trình duyệt này. Ảnh không được
                  tải lên Hub, chưa đồng bộ giữa hai máy và không dùng dữ liệu
                  nhạy cảm.
                </p>
              </aside>
            </div>
            {activeImageId &&
              selectedNote &&
              (() => {
                const images = selectedNote.images;
                const activeIndex = images.findIndex(
                  (image) => image.id === activeImageId,
                );
                const activeImage = images[activeIndex];
                const src = activeImage ? imageUrls[activeImage.id] : undefined;
                if (!activeImage) return null;
                return (
                  <div
                    className="shared-notes-image-viewer"
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Xem ảnh ${activeImage.name}`}
                    onClick={() => setActiveImageId(null)}
                  >
                    <div
                      className="shared-notes-image-viewer-panel"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <header>
                        <span title={activeImage.name}>
                          {activeImage.name} · {activeIndex + 1}/{images.length}
                        </span>
                        <button
                          type="button"
                          aria-label="Đóng xem ảnh"
                          onClick={() => setActiveImageId(null)}
                        >
                          ×
                        </button>
                      </header>
                      <div className="shared-notes-image-stage">
                        {src ? (
                          <img
                            src={src}
                            alt={activeImage.name}
                            style={{ transform: `scale(${imageZoom})` }}
                          />
                        ) : (
                          <p>Ảnh chưa sẵn sàng để xem.</p>
                        )}
                      </div>
                      <footer>
                        <button
                          type="button"
                          aria-label="Thu nhỏ ảnh"
                          onClick={() =>
                            setImageZoom((value) =>
                              Math.max(0.25, Number((value - 0.25).toFixed(2))),
                            )
                          }
                        >
                          −
                        </button>
                        <span>{Math.round(imageZoom * 100)}%</span>
                        <button
                          type="button"
                          aria-label="Phóng to ảnh"
                          onClick={() =>
                            setImageZoom((value) =>
                              Math.min(4, Number((value + 0.25).toFixed(2))),
                            )
                          }
                        >
                          ＋
                        </button>
                        <button type="button" onClick={() => setImageZoom(1)}>
                          Đặt lại
                        </button>
                        <span className="shared-notes-viewer-spacer" />
                        <button
                          type="button"
                          aria-label="Ảnh trước"
                          disabled={images.length < 2}
                          onClick={() => {
                            setActiveImageId(
                              images[
                                (activeIndex - 1 + images.length) %
                                  images.length
                              ].id,
                            );
                            setImageZoom(1);
                          }}
                        >
                          ‹
                        </button>
                        <button
                          type="button"
                          aria-label="Ảnh tiếp theo"
                          disabled={images.length < 2}
                          onClick={() => {
                            setActiveImageId(
                              images[(activeIndex + 1) % images.length].id,
                            );
                            setImageZoom(1);
                          }}
                        >
                          ›
                        </button>
                      </footer>
                    </div>
                  </div>
                );
              })()}
            {error && (
              <p className="shared-notes-error" role="alert">
                {error}
              </p>
            )}
          </section>
        </div>
      )}
    </>
  );
}
