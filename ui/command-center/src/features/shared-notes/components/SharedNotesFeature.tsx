import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SharedNote } from "../domain/note";
import { sharedNotesRepository } from "../local/sharedNotesRepository";
import "./shared-notes.css";

type NoteFilter = "active" | "deleted";

export function SharedNotesFeature() {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState<SharedNote[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<NoteFilter>("active");
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState("Chỉ lưu trên máy này");
  const [error, setError] = useState("");
  const launcherRef = useRef<HTMLButtonElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const visibleNotes = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return notes.filter(note => {
      if (filter === "active" && note.deletedAt) return false;
      if (filter === "deleted" && !note.deletedAt) return false;
      return !query || note.title.toLocaleLowerCase().includes(query) ||
        note.content.toLocaleLowerCase().includes(query);
    });
  }, [filter, notes, search]);

  const selectedNote = notes.find(note => note.id === selectedId && (filter === "deleted" ? Boolean(note.deletedAt) : !note.deletedAt));

  const refresh = useCallback(async (preferredId?: string | null, filterOverride?: NoteFilter) => {
    try {
      const next = await sharedNotesRepository.list();
      const activeFilter = filterOverride ?? filter;
      setNotes(next);
      const candidate = preferredId === undefined ? selectedId : preferredId;
      const match = candidate ? next.find(note => note.id === candidate && (activeFilter === "deleted" ? Boolean(note.deletedAt) : !note.deletedAt)) : undefined;
      const first = next.find(note => activeFilter === "deleted" ? Boolean(note.deletedAt) : !note.deletedAt);
      const chosen = match ?? first ?? null;
      setSelectedId(chosen?.id ?? null);
      setTitle(chosen?.title ?? "");
      setContent(chosen?.content ?? "");
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể tải ghi chú.");
    }
  }, [filter, selectedId]);

  useEffect(() => {
    if (!open) {
      launcherRef.current?.focus();
      return;
    }
    void refresh();
    const frame = window.requestAnimationFrame(() => titleInputRef.current?.focus());
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, refresh]);

  useEffect(() => {
    if (!selectedNote) {
      setTitle("");
      setContent("");
      return;
    }
    setTitle(selectedNote.title);
    setContent(selectedNote.content);
  }, [selectedId, selectedNote?.updatedAt, selectedNote?.title, selectedNote?.content]);

  async function createNote() {
    try {
      const note = await sharedNotesRepository.create();
      setFilter("active");
      await refresh(note.id, "active");
      setStatus("Đã lưu trên máy này");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể tạo ghi chú.");
    }
  }

  async function saveSelected() {
    if (!selectedId || !selectedNote) return;
    try {
      const updated = await sharedNotesRepository.update(selectedId, { title: title.trim() || "Không có tiêu đề", content });
      setNotes(current => current.map(note => note.id === updated.id ? updated : note));
      setStatus("Đã lưu trên máy này");
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể lưu ghi chú.");
    }
  }

  async function toggleDeleted(note: SharedNote, deleted: boolean) {
    try {
      await sharedNotesRepository.setDeleted(note.id, deleted);
      await refresh(null);
      setStatus(deleted ? "Đã chuyển vào mục Đã xóa" : "Đã khôi phục ghi chú");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể cập nhật ghi chú.");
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
                <p className="shared-notes-eyebrow">MYSTICOS · LOCAL WORKSPACE</p>
                <h1 id="shared-notes-heading">Ghi Chú Chung</h1>
                <p className="shared-notes-subtitle">Ghi chú được lưu cục bộ trên thiết bị này.</p>
              </div>
              <div className="shared-notes-header-actions">
                <span className="shared-notes-local-state"><i /> {status}</span>
                <button type="button" className="shared-notes-icon-button" aria-label="Đóng Ghi Chú Chung" onClick={() => setOpen(false)}>×</button>
              </div>
            </header>

            <div className="shared-notes-workspace">
              <aside className="shared-notes-list-pane" aria-label="Danh sách ghi chú">
                <button type="button" className="shared-notes-primary-button" onClick={() => void createNote()}>＋ Ghi chú mới</button>
                <input className="shared-notes-search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Tìm trong ghi chú…" aria-label="Tìm ghi chú" />
                <div className="shared-notes-filters" aria-label="Lọc ghi chú">
                  <button type="button" aria-pressed={filter === "active"} onClick={() => { setFilter("active"); setSelectedId(null); }}>Đang dùng</button>
                  <button type="button" aria-pressed={filter === "deleted"} onClick={() => { setFilter("deleted"); setSelectedId(null); }}>Đã xóa</button>
                </div>
                <div className="shared-notes-items">
                  {visibleNotes.map(note => (
                    <button type="button" key={note.id} className={note.id === selectedId ? "shared-notes-item is-selected" : "shared-notes-item"} onClick={() => setSelectedId(note.id)}>
                      <strong>{note.title || "Không có tiêu đề"}</strong>
                      <span>{note.content.trim().slice(0, 72) || "Chưa có nội dung"}</span>
                      <small>{new Date(note.updatedAt).toLocaleString()}</small>
                    </button>
                  ))}
                  {visibleNotes.length === 0 && <p className="shared-notes-empty">Chưa có ghi chú trong mục này.</p>}
                </div>
              </aside>

              <main className="shared-notes-editor">
                {selectedNote ? (
                  <>
                    <label htmlFor="shared-note-title">Tiêu đề</label>
                    <input ref={titleInputRef} id="shared-note-title" className="shared-notes-title-input" value={title} onChange={event => setTitle(event.target.value)} onBlur={() => void saveSelected()} />
                    <label htmlFor="shared-note-content">Nội dung</label>
                    <textarea id="shared-note-content" className="shared-notes-content-input" value={content} onChange={event => setContent(event.target.value)} onBlur={() => void saveSelected()} placeholder="Bắt đầu viết ghi chú…" />
                    <footer className="shared-notes-editor-footer">
                      <span>{status}</span>
                      {filter === "deleted"
                        ? <button type="button" className="shared-notes-secondary-button" onClick={() => void toggleDeleted(selectedNote, false)}>Khôi phục</button>
                        : <button type="button" className="shared-notes-danger-button" onClick={() => void toggleDeleted(selectedNote, true)}>Chuyển vào Đã xóa</button>}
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
                <div className="shared-notes-sync-indicator"><i /> Lưu cục bộ</div>
                <p>Hub đồng bộ chưa được kết nối.</p>
                <p className="shared-notes-security-note">Bản Pilot hiện chỉ lưu trên trình duyệt này. Chưa đồng bộ giữa hai máy và không dùng dữ liệu nhạy cảm.</p>
              </aside>
            </div>
            {error && <p className="shared-notes-error" role="alert">{error}</p>}
          </section>
        </div>
      )}
    </>
  );
}
