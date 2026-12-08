import Login from "./Login";
import { Link, usePath } from "./router";
import { useSession } from "./useSession";
import CrmCallback from "./components/CrmCallback";
import CrmPanel from "./components/CrmPanel";
import Inbox from "./components/Inbox";
import LetterView from "./components/LetterView";
import Notifications from "./components/Notifications";

export default function App() {
  const { user, setUser, loading, logout } = useSession();
  const path = usePath();
  if (loading) return <main><p>Loading...</p></main>;
  if (!user) return <Login role="portal" onLogin={setUser} />;
  const letterId = path.match(/^\/letters\/(\d+)$/)?.[1];
  return (
    <>
      <header>
        <h1><Link to="/" style={{ color: "inherit", textDecoration: "none" }}>Portal</Link></h1>
        <span><Notifications /> {user.name} <button className="secondary" onClick={logout}>Sign out</button></span>
      </header>
      {path === "/crm/callback" ? <CrmCallback /> : letterId ? <LetterView id={Number(letterId)} /> : <><Inbox /><CrmPanel /></>}
    </>
  );
}
