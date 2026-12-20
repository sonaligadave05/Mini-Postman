import { useState } from 'react';

// The "Save" strip above the request builder
export default function SaveRequestForm({ request, collections, onSave }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(request.name || '');
  const [collectionId, setCollectionId] = useState(request.collection || '');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const isEditing = Boolean(request.id);
  // if nothing is chosen yet, use the first collection
  const chosenCollection = collectionId || collections[0]?._id || '';

  const submit = async (asNew) => {
    setError('');
    setMessage('');

    if (!name.trim()) {
      setError('Please give the request a name');
      return;
    }
    if (!chosenCollection) {
      setError('Create a collection in the left panel first');
      return;
    }

    setSaving(true);
    const problem = await onSave(name.trim(), chosenCollection, asNew);
    setSaving(false);

    if (problem) {
      setError(problem);
    } else {
      setMessage(isEditing && !asNew ? 'Updated' : 'Saved');
      setOpen(false);
    }
  };

  return (
    <div className="save-strip">
      {!open && (
        <div className="save-row">
          <button type="button" className="ghost-solid" onClick={() => setOpen(true)}>
            {isEditing ? 'Update / Save as new' : 'Save request'}
          </button>
          {isEditing && <span className="muted">Editing: {request.name}</span>}
          {message && <span className="ok-text">{message}</span>}
        </div>
      )}

      {open && (
        <div className="save-form">
          <input
            placeholder="Request name (e.g. Get todo 1)"
            value={name}
            maxLength={80}
            onChange={(e) => setName(e.target.value)}
          />
          <select
            value={chosenCollection}
            disabled={isEditing}
            onChange={(e) => setCollectionId(e.target.value)}
          >
            {collections.length === 0 && <option value="">No collections</option>}
            {collections.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>

          {isEditing ? (
            <>
              <button type="button" disabled={saving} onClick={() => submit(false)}>Update</button>
              <button type="button" disabled={saving} className="ghost-solid" onClick={() => submit(true)}>
                Save as new
              </button>
            </>
          ) : (
            <button type="button" disabled={saving} onClick={() => submit(false)}>Save</button>
          )}
          <button type="button" className="ghost-solid" onClick={() => setOpen(false)}>Cancel</button>

          {error && <div className="error full">{error}</div>}
        </div>
      )}
    </div>
  );
}
