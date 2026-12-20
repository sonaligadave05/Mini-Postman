import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import SaveRequestForm from '../components/SaveRequestForm';
import RequestBuilder from '../components/RequestBuilder';

const blankRow = () => ({ key: '', value: '' });

// the form always shows at least one empty row
const withRow = (rows) =>
  rows && rows.length ? rows.map(({ key, value }) => ({ key, value })) : [blankRow()];

const newRequest = () => ({
  id: null, // null means "not saved yet"
  name: '',
  collection: '',
  method: 'GET',
  url: 'https://jsonplaceholder.typicode.com/todos/1',
  params: [blankRow()],
  headers: [blankRow()],
  body: '',
});

const messageFrom = (err) => err.response?.data?.message || 'Something went wrong';

const filled = (rows) => rows.filter((r) => r.key.trim());

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [collections, setCollections] = useState([]);
  const [saved, setSaved] = useState([]);
  const [request, setRequest] = useState(newRequest());
  const [loadCount, setLoadCount] = useState(0); // changes when we load a different request
  const [error, setError] = useState('');

  // load the user's collections and saved requests once, when the page opens
  useEffect(() => {
    const load = async () => {
      try {
        const [c, r] = await Promise.all([api.get('/collections'), api.get('/requests')]);
        setCollections(c.data);
        setSaved(r.data);
      } catch (err) {
        setError(messageFrom(err));
      }
    };
    load();
  }, []);

  const openRequest = (next) => {
    setRequest(next);
    setLoadCount((n) => n + 1);
  };

  const handleSelect = (r) =>
    openRequest({
      id: r._id,
      name: r.name,
      collection: r.collection,
      method: r.method,
      url: r.url,
      params: withRow(r.params),
      headers: withRow(r.headers),
      body: r.body || '',
    });

  const handleAddCollection = async (name) => {
    setError('');
    try {
      const { data } = await api.post('/collections', { name });
      setCollections((prev) => [data, ...prev]);
      return true;
    } catch (err) {
      setError(messageFrom(err));
      return false;
    }
  };

  const handleRenameCollection = async (c) => {
    const name = window.prompt('New collection name', c.name);
    if (!name || !name.trim()) return;
    setError('');
    try {
      const { data } = await api.put(`/collections/${c._id}`, { name: name.trim() });
      setCollections((prev) => prev.map((x) => (x._id === data._id ? data : x)));
    } catch (err) {
      setError(messageFrom(err));
    }
  };

  const handleDeleteCollection = async (c) => {
    if (!window.confirm(`Delete "${c.name}" and all requests inside it?`)) return;
    setError('');
    try {
      await api.delete(`/collections/${c._id}`);
      setCollections((prev) => prev.filter((x) => x._id !== c._id));
      setSaved((prev) => prev.filter((r) => r.collection !== c._id));
      if (request.collection === c._id) openRequest(newRequest());
    } catch (err) {
      setError(messageFrom(err));
    }
  };

  const handleDeleteRequest = async (r) => {
    if (!window.confirm(`Delete the request "${r.name}"?`)) return;
    setError('');
    try {
      await api.delete(`/requests/${r._id}`);
      setSaved((prev) => prev.filter((x) => x._id !== r._id));
      if (request.id === r._id) setRequest({ ...request, id: null });
    } catch (err) {
      setError(messageFrom(err));
    }
  };

  // returns '' when it worked, or an error message when it failed
  const handleSave = async (name, collectionId, asNew) => {
    const payload = {
      name,
      method: request.method,
      url: request.url.trim(),
      headers: filled(request.headers),
      params: filled(request.params),
      body: request.body,
    };

    try {
      let data;
      if (request.id && !asNew) {
        ({ data } = await api.put(`/requests/${request.id}`, payload));
        setSaved((prev) => prev.map((r) => (r._id === data._id ? data : r)));
      } else {
        const collection = request.id ? request.collection : collectionId;
        ({ data } = await api.post('/requests', { ...payload, collection }));
        setSaved((prev) => [data, ...prev]);
      }
      setRequest({ ...request, id: data._id, name: data.name, collection: data.collection });
      return '';
    } catch (err) {
      return messageFrom(err);
    }
  };

  return (
    <div>
      <header className="topbar">
        <strong>Mini Postman</strong>
        <div>
          <span className="muted">Hello, {user.name}</span>
          <button className="small" onClick={logout}>Logout</button>
        </div>
      </header>

      <div className="layout">
        <Sidebar
          collections={collections}
          saved={saved}
          activeId={request.id}
          error={error}
          onSelect={handleSelect}
          onNew={() => openRequest(newRequest())}
          onAddCollection={handleAddCollection}
          onRenameCollection={handleRenameCollection}
          onDeleteCollection={handleDeleteCollection}
          onDeleteRequest={handleDeleteRequest}
        />

        <main className="main">
          <SaveRequestForm
            key={`save-${loadCount}`}
            request={request}
            collections={collections}
            onSave={handleSave}
          />
          <RequestBuilder key={`builder-${loadCount}`} request={request} setRequest={setRequest} />
        </main>
      </div>
    </div>
  );
}
