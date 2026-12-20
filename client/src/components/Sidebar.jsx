import { useState } from 'react';

// Left panel: shows the user's collections and the requests saved inside them
export default function Sidebar({
  collections,
  saved,
  activeId,
  error,
  onSelect,
  onNew,
  onAddCollection,
  onRenameCollection,
  onDeleteCollection,
  onDeleteRequest,
}) {
  const [name, setName] = useState('');
  const [closed, setClosed] = useState({}); // which collections are folded shut

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const ok = await onAddCollection(name.trim());
    if (ok) setName('');
  };

  const toggle = (id) => setClosed({ ...closed, [id]: !closed[id] });

  return (
    <aside className="sidebar">
      <button type="button" className="new-btn" onClick={onNew}>+ New request</button>

      <h4>Collections</h4>
      <form className="add-collection" onSubmit={handleAdd}>
        <input
          placeholder="New collection name"
          value={name}
          maxLength={60}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>

      {error && <div className="error">{error}</div>}

      {collections.length === 0 && (
        <p className="muted">No collections yet. Create one above.</p>
      )}

      {collections.map((c) => {
        const items = saved.filter((r) => r.collection === c._id);
        const isClosed = closed[c._id];

        return (
          <div className="collection" key={c._id}>
            <div className="collection-head">
              <button type="button" className="link-btn grow" onClick={() => toggle(c._id)}>
                {isClosed ? '\u25B8' : '\u25BE'} {c.name} ({items.length})
              </button>
              <button type="button" className="tiny" onClick={() => onRenameCollection(c)}>Rename</button>
              <button type="button" className="tiny danger" onClick={() => onDeleteCollection(c)}>Delete</button>
            </div>

            {!isClosed && items.length === 0 && (
              <p className="muted small-text">No saved requests yet</p>
            )}

            {!isClosed &&
              items.map((r) => (
                <div key={r._id} className={`saved-item ${activeId === r._id ? 'active' : ''}`}>
                  <button type="button" className="link-btn grow" onClick={() => onSelect(r)}>
                    <span className={`m m-${r.method}`}>{r.method}</span> {r.name}
                  </button>
                  <button type="button" className="tiny danger" onClick={() => onDeleteRequest(r)}>
                    &times;
                  </button>
                </div>
              ))}
          </div>
        );
      })}
    </aside>
  );
}
