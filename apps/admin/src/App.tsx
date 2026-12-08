import Login from "./Login";
import { useSession } from "./useSession";
import LetterForm from "./letters/LetterForm";
import LettersTable from "./letters/LettersTable";
import { useLetters } from "./letters/useLetters";

export default function App() {
  const { user, setUser, loading, logout } = useSession();
  if (loading) return <main><p>Loading...</p></main>;
  if (!user) return <Login role="admin" onLogin={setUser} />;
  return (
    <>
      <header>
        <h1>Letter Studio</h1>
        <span>{user.name} <button className="secondary" onClick={logout}>Sign out</button></span>
      </header>
      <Letters />
    </>
  );
}

function Letters() {
  const l = useLetters();
  return (
    <main>
      <LetterForm
        editing={l.editing} templates={l.templates} recipients={l.recipients} templateKey={l.templateKey}
        fill={l.fill} error={l.error} notice={l.notice}
        onPickTemplate={l.pickTemplate} onSave={l.save} onSaveTemplate={l.saveTemplate} onCancel={() => l.setEditing(null)}
      />
      <LettersTable letters={l.letters} recipients={l.recipients} onEdit={l.setEditing} onDuplicate={l.duplicate} onPublish={l.publish} />
    </main>
  );
}
