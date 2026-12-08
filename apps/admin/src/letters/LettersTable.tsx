import { useState } from "react";
import type { Letter, Recipient } from "./types";

type Props = {
  letters: Letter[];
  recipients: Recipient[];
  canPublish: boolean;
  selected: number[];
  bulkNotice: string;
  confirmingId: number | null;
  onToggle: (id: number) => void;
  onPublishSelected: () => void;
  onEdit: (l: Letter) => void;
  onDuplicate: (l: Letter) => void;
  onPublish: (l: Letter) => void;
  onConfirmDelete: (id: number | null) => void;
  onDelete: (l: Letter) => void;
};

const STATUSES = ["draft", "rendering", "delivered", "failed"];

export default function LettersTable({ letters, recipients, canPublish, selected, bulkNotice, confirmingId, onToggle, onPublishSelected, onEdit, onDuplicate, onPublish, onConfirmDelete, onDelete }: Props) {
  const [status, setStatus] = useState("");
  const shown = status ? letters.filter((l) => l.status === status) : letters;
  return (
    <>
      <h2>Letters</h2>
      <label>Status
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </label>
      <div>
        <button disabled={selected.length === 0} onClick={onPublishSelected}>Publish selected</button>
        {bulkNotice && <span className="ok" role="status"> {bulkNotice}</span>}
      </div>
      <table>
        <thead><tr><th></th><th>Title</th><th>Recipient</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {shown.map((l) => (
            <tr key={l.id}>
              <td>{!l.published && <input type="checkbox" aria-label={`Select ${l.title}`} checked={selected.includes(l.id)} onChange={() => onToggle(l.id)} />}</td>
              <td>{l.title}</td>
              <td>{recipients.find((r) => r.id === l.recipientId)?.name ?? l.recipientId}</td>
              <td><span className={`status status-${l.status}`}>{l.status}</span></td>
              <td>
                {confirmingId === l.id ? (
                  <>
                    <span>Delete this letter?</span>{" "}
                    <button onClick={() => onDelete(l)}>Confirm delete</button>{" "}
                    <button className="secondary" onClick={() => onConfirmDelete(null)}>Keep</button>
                  </>
                ) : (
                  <>
                    {l.published
                      ? <button className="secondary" onClick={() => onDuplicate(l)}>Duplicate</button>
                      : <button className="secondary" onClick={() => onEdit(l)}>Edit</button>}{" "}
                    {canPublish && (!l.published || l.status === "failed") && <button onClick={() => onPublish(l)}>{l.status === "failed" ? "Resend" : "Send"}</button>}{" "}
                    {canPublish && <button className="secondary" onClick={() => onConfirmDelete(l.id)}>Delete</button>}
                  </>
                )}
              </td>
            </tr>
          ))}
          {shown.length === 0 && <tr><td colSpan={5}>{status ? "No letters with this status." : "Nothing here yet. Compose your first letter above."}</td></tr>}
        </tbody>
      </table>
    </>
  );
}
