import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import { usePoll } from "../usePoll";

type Client = { id: string; name: string; email: string };
type Crm = { connected: boolean; clients: Client[] };

const CRM_URL = import.meta.env.VITE_CRM_URL as string;
export const REDIRECT_URI = `${location.origin}/crm/callback`;

export default function CrmPanel() {
  const fetchCrm = useCallback(() => api<Crm>("/crm/connection"), []);
  const { data, reload } = usePoll(fetchCrm, 5000);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [clients, setClients] = useState<Client[] | null>(null);
  const connected = !!data?.connected;
  useEffect(() => {
    if (!connected) return;
    let stale = false;
    api<Client[]>(`/crm/clients?q=${encodeURIComponent(query)}`).then((r) => { if (!stale) setClients(r); });
    return () => { stale = true; };
  }, [connected, query]);
  const disconnect = async () => {
    try { await api("/crm/connection", { method: "DELETE" }); setError(""); setClients(null); setQuery(""); await reload(); } catch (e) { setError((e as Error).message); }
  };
  const connect = () => {
    const q = new URLSearchParams({ client_id: "portal-app", response_type: "code", redirect_uri: REDIRECT_URI, state: crypto.randomUUID() });
    sessionStorage.setItem("crm_state", q.get("state")!);
    location.href = `${CRM_URL}/authorize?${q}`;
  };
  return (
    <main>
      <h2>CRM</h2>
      {data?.connected ? (
        <>
          <p className="ok" role="status">Your CRM is connected</p>
          <button className="secondary" onClick={disconnect}>Disconnect CRM</button>
          {error && <p className="error" role="alert">{error}</p>}
          <h3>Clients ({data.clients.length})</h3>
          <label>Search clients <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
          {clients?.length === 0 ? <p>No clients found.</p> : (
            <ul aria-label="CRM clients">{clients?.map((c) => <li key={c.id}>{c.name} ({c.email})</li>)}</ul>
          )}
        </>
      ) : (
        <button onClick={connect}>Connect your CRM</button>
      )}
    </main>
  );
}
