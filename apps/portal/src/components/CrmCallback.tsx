import { useEffect, useState } from "react";
import { api } from "../api";
import { Link, navigate } from "../router";
import { REDIRECT_URI } from "./CrmPanel";

export default function CrmCallback() {
  const [msg, setMsg] = useState("Connecting to CRM...");
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    const code = p.get("code");
    if (p.get("error") === "access_denied") { setMsg("CRM connection was cancelled."); return; }
    if (p.get("error") || !code || p.get("state") !== sessionStorage.getItem("crm_state")) { setMsg("CRM connection failed"); return; }
    api("/crm/connect", { method: "POST", body: { code, redirectUri: REDIRECT_URI } })
      .then(() => navigate("/", true))
      .catch(() => setMsg("CRM connection failed"));
  }, []);
  const done = msg.startsWith("CRM connection");
  return <main><p role="status">{msg}</p>{done && <Link to="/">Back to inbox</Link>}</main>;
}
