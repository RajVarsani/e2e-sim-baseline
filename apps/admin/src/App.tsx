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
        <span>{user.name} ({user.role}) <button className="secondary" onClick={logout}>Sign out</button></span>
      </header>
      <Letters canPublish={user.role === "admin"} />
    </>
  );
}

function Letters({ canPublish }: { canPublish: boolean }) {
  const l = useLetters();
  return (
    <main>
      <LetterForm
        editing={l.editing} templates={l.templates} recipients={l.recipients} templateKey={l.templateKey}
        fill={l.fill} error={l.error} notice={l.notice}
        onPickTemplate={l.pickTemplate} onSave={l.save} onSaveTemplate={l.saveTemplate} onCancel={() => l.setEditing(null)}
      />
      <LettersTable
        letters={l.letters} recipients={l.recipients} canPublish={canPublish} selected={l.selected} bulkNotice={l.bulkNotice} confirmingId={l.confirmingId}
        onToggle={l.toggle} onPublishSelected={l.publishSelected} onEdit={l.setEditing} onDuplicate={l.duplicate} onPublish={l.publish}
        onConfirmDelete={l.setConfirmingId} onDelete={l.remove}
      />
    </main>
  );
}
