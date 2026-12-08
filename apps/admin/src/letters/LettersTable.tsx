import type { Letter, Recipient } from "./types";

type Props = {
  letters: Letter[];
  recipients: Recipient[];
  onEdit: (l: Letter) => void;
  onDuplicate: (l: Letter) => void;
  onPublish: (l: Letter) => void;
};

export default function LettersTable({ letters, recipients, onEdit, onDuplicate, onPublish }: Props) {
  return (
    <>
      <h2>Letters</h2>
      <table>
        <thead><tr><th>Title</th><th>Recipient</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {letters.map((l) => (
            <tr key={l.id}>
              <td>{l.title}</td>
              <td>{recipients.find((r) => r.id === l.recipientId)?.name ?? l.recipientId}</td>
              <td><span className={`status status-${l.status}`}>{l.status}</span></td>
              <td>
                {l.published
                  ? <button className="secondary" onClick={() => onDuplicate(l)}>Duplicate</button>
                  : <button className="secondary" onClick={() => onEdit(l)}>Edit</button>}{" "}
                {(!l.published || l.status === "failed") && <button onClick={() => onPublish(l)}>{l.status === "failed" ? "Resend" : "Send"}</button>}
              </td>
            </tr>
          ))}
          {letters.length === 0 && <tr><td colSpan={4}>Nothing here yet. Compose your first letter above.</td></tr>}
        </tbody>
      </table>
    </>
  );
}
