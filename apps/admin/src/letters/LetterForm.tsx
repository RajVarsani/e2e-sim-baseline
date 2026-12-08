import type { FormEvent } from "react";
import type { Letter, Recipient, Template } from "./types";

type Props = {
  editing: Letter | null;
  templates: Template[];
  recipients: Recipient[];
  templateKey: string;
  fill: { title: string; body: string } | null;
  error: string;
  notice: string;
  onPickTemplate: (id: string) => void;
  onSave: (e: FormEvent<HTMLFormElement>) => void;
  onSaveTemplate: (form: HTMLFormElement) => void;
  onCancel: () => void;
};

export default function LetterForm({ editing, templates, recipients, templateKey, fill, error, notice, onPickTemplate, onSave, onSaveTemplate, onCancel }: Props) {
  return (
    <>
      <h2>{editing ? `Edit letter #${editing.id}` : "Compose letter"}</h2>
      {!editing && (
        <label>Template
          <select value={templateKey} onChange={(e) => onPickTemplate(e.target.value)}>
            <option value="">Start from scratch</option>
            {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
      )}
      <form key={editing?.id ?? `new-${templateKey}`} onSubmit={onSave} aria-label={editing ? "Edit letter" : "Compose letter"}>
        <label>Title <input name="title" required defaultValue={editing?.title ?? fill?.title} /></label>
        <label>Body <textarea name="body" rows={4} required defaultValue={editing?.body ?? fill?.body} /></label>
        <label>Recipient
          <select name="recipient" required defaultValue={editing?.recipientId ?? ""}>
            <option value="" disabled>Select a recipient</option>
            {recipients.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.email})</option>)}
          </select>
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        {notice && <p role="status">{notice}</p>}
        <div>
          <button type="submit">{editing ? "Save changes" : "Save draft"}</button>{" "}
          {!editing && <button type="button" className="secondary" onClick={(e) => onSaveTemplate(e.currentTarget.form!)}>Save as template</button>}{" "}
          {editing && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
        </div>
      </form>
    </>
  );
}
