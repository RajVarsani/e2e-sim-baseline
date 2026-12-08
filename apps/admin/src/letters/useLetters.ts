import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api } from "../api";
import type { Letter, Recipient, Template } from "./types";

export function useLetters() {
  const [letters, setLetters] = useState<Letter[]>([]);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [editing, setEditing] = useState<Letter | null>(null);
  const [error, setError] = useState("");
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [bulkNotice, setBulkNotice] = useState("");
  const [templates, setTemplates] = useState<Template[]>([]);
  const [notice, setNotice] = useState("");
  const [fill, setFill] = useState<{ title: string; body: string } | null>(null);
  const [templateKey, setTemplateKey] = useState("");

  const load = useCallback(() => api<Letter[]>("/letters").then(setLetters).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); api<Recipient[]>("/users").then(setRecipients); api<Template[]>("/templates").then(setTemplates); }, [load]);
  useEffect(() => { const t = setInterval(load, 1000); return () => clearInterval(t); }, [load]);

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const body = { title: f.get("title"), body: f.get("body"), recipientId: Number(f.get("recipient")) };
    try {
      if (editing) {
        await api(`/letters/${editing.id}`, { method: "PUT", body });
        setEditing(null);
      } else {
        await api("/letters", { method: "POST", body });
      }
      form.reset();
      setError("");
      setTemplateKey(""); setFill(null); setNotice("");
      await load();
    } catch (err) { setError((err as Error).message); }
  }
  async function saveTemplate(form: HTMLFormElement) {
    const f = new FormData(form);
    const title = String(f.get("title") ?? "");
    const body = String(f.get("body") ?? "");
    try {
      const t = await api<Template>("/templates", { method: "POST", body: { name: title, title, body } });
      setTemplates((ts) => [...ts, t]);
      setError("");
      setNotice("Template saved");
    } catch (err) { setNotice(""); setError((err as Error).message); }
  }
  function pickTemplate(id: string) {
    setTemplateKey(id);
    const t = templates.find((x) => String(x.id) === id);
    setFill(t ? { title: t.title, body: t.body } : null);
  }
  async function duplicate(l: Letter) {
    try {
      await api("/letters", { method: "POST", body: { title: `Copy of ${l.title}`, body: l.body, recipientId: l.recipientId } });
      await load();
    } catch (err) { setError((err as Error).message); }
  }
  async function publish(l: Letter) {
    // test hook: ?forceFail=1 on the admin URL makes renders fail (API needs TEST_MODE=1)
    const q = new URLSearchParams(location.search).get("forceFail") === "1" ? "?forceFail=1" : "";
    try { await api(`/letters/${l.id}/publish${q}`, { method: "POST" }); await load(); } catch (err) { setError((err as Error).message); }
  }
  async function remove(l: Letter) {
    try {
      await api(`/letters/${l.id}`, { method: "DELETE" });
      setConfirmingId(null);
      if (editing?.id === l.id) setEditing(null);
      await load();
    } catch (err) { setError((err as Error).message); }
  }
  async function publishSelected() {
    const q = new URLSearchParams(location.search).get("forceFail") === "1" ? "?forceFail=1" : "";
    const ids = selected.filter((id) => letters.some((l) => l.id === id && !l.published));
    try {
      for (const id of ids) await api(`/letters/${id}/publish${q}`, { method: "POST" });
      setSelected([]);
      setBulkNotice(`Published ${ids.length} letters`);
      await load();
    } catch (err) { setError((err as Error).message); }
  }
  const toggle = (id: number) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return {
    letters, recipients, templates, editing, setEditing, error, notice, fill, templateKey, confirmingId, setConfirmingId, selected, bulkNotice,
    save, saveTemplate, pickTemplate, duplicate, publish, remove, publishSelected, toggle,
  };
}
