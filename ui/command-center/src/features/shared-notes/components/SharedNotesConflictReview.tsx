import { useEffect, useState } from "react";
import type { NoteConflictRecord, NoteConflictResolutionChoice } from "../local/sharedNotesConflictRepository";

interface Props {
  readonly conflict: NoteConflictRecord;
  readonly busy?: boolean;
  readonly onResolve: (
    choice: NoteConflictResolutionChoice,
    manualCandidate?: { title: string; content: string },
  ) => void;
  readonly onCancel: () => void;
}

export function SharedNotesConflictReview({ conflict, busy = false, onResolve, onCancel }: Props) {
  const [mergeTitle, setMergeTitle] = useState(conflict.localCandidate.title);
  const [mergeContent, setMergeContent] = useState(conflict.localCandidate.content);

  useEffect(() => {
    setMergeTitle(conflict.localCandidate.title);
    setMergeContent(conflict.localCandidate.content);
  }, [conflict.conflictId, conflict.localCandidate.title, conflict.localCandidate.content]);

  return (
    <section className="shared-notes-conflict-review" aria-labelledby="shared-notes-conflict-heading">
      <header className="shared-notes-conflict-heading">
        <div>
          <p className="shared-notes-eyebrow">CẦN QUYẾT ĐỊNH THỦ CÔNG</p>
          <h2 id="shared-notes-conflict-heading">Xung đột phiên bản</h2>
          <p>Hai bản được giữ riêng. Chưa có nội dung nào bị ghi đè hoặc gửi lên Hub.</p>
        </div>
        <button type="button" className="shared-notes-secondary-button" onClick={onCancel} disabled={busy}>Đóng</button>
      </header>
      <div className="shared-notes-conflict-meta">
        <span>Note: {conflict.noteId}</span>
        <span>Hub v{conflict.remoteServerVersion}</span>
        <span>{conflict.reason}</span>
      </div>
      <div className="shared-notes-conflict-candidates">
        <article>
          <h3>Bản trên máy này</h3>
          <strong>{conflict.localCandidate.title || "Không có tiêu đề"}</strong>
          <p>{conflict.localCandidate.content || "Không có nội dung"}</p>
          <small>{conflict.localCandidate.deletedAt ? "Đang ở mục Đã xóa" : "Đang hoạt động"}</small>
        </article>
        <article>
          <h3>Bản trên Hub</h3>
          <strong>{conflict.remoteCandidate.title || "Không có tiêu đề"}</strong>
          <p>{conflict.remoteCandidate.content || "Không có nội dung"}</p>
          <small>{conflict.remoteCandidate.deletedAt ? "Hub đã đánh dấu xóa" : "Đang hoạt động"} · v{conflict.remoteCandidate.version}</small>
        </article>
      </div>
      <div className="shared-notes-conflict-merge">
        <h3>Tự hợp nhất</h3>
        <label htmlFor="shared-notes-merge-title">Tiêu đề cuối cùng</label>
        <input id="shared-notes-merge-title" value={mergeTitle} maxLength={200}
          onChange={event => setMergeTitle(event.target.value)} disabled={busy} />
        <label htmlFor="shared-notes-merge-content">Nội dung cuối cùng</label>
        <textarea id="shared-notes-merge-content" value={mergeContent}
          onChange={event => setMergeContent(event.target.value)} disabled={busy} />
        <small>Trạng thái xóa được giữ theo bản local. Ảnh đính kèm vẫn nằm trên thiết bị này.</small>
      </div>
      <footer className="shared-notes-conflict-actions">
        <button type="button" className="shared-notes-secondary-button" disabled={busy}
          onClick={() => onResolve("KEEP_LOCAL")}>Giữ bản trên máy</button>
        <button type="button" className="shared-notes-secondary-button" disabled={busy}
          onClick={() => onResolve("ACCEPT_REMOTE")}>Dùng bản Hub</button>
        <button type="button" className="shared-notes-primary-button" disabled={busy || !mergeTitle.trim()}
          onClick={() => onResolve("MANUAL_MERGE", { title: mergeTitle.trim(), content: mergeContent })}>
          Lưu bản hợp nhất
        </button>
      </footer>
    </section>
  );
}
