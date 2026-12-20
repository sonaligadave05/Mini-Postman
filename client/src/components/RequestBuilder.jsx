import { useState } from 'react';
import api from '../api';
import KeyValueEditor from './KeyValueEditor';
import ResponseViewer from './ResponseViewer';

const METHODS = ['GET', 'POST', 'PUT', 'DELETE'];

// turns [{key:'a', value:'1'}] into { a: '1' } and skips empty rows
const toObject = (rows) => {
  const obj = {};
  rows.forEach(({ key, value }) => {
    if (key.trim()) obj[key.trim()] = value;
  });
  return obj;
};

const countFilled = (rows) => rows.filter((r) => r.key.trim()).length;

export default function RequestBuilder({ request, setRequest }) {
  const [tab, setTab] = useState('params');
  const [result, setResult] = useState({ loading: false, error: '', response: null });

  const change = (field, value) => setRequest({ ...request, [field]: value });

  const handleSend = async (e) => {
    e.preventDefault();

    if (!request.url.trim()) {
      setResult({ loading: false, error: 'Please enter a URL', response: null });
      return;
    }

    // the body is typed as text, so turn it into real JSON before sending
    let body;
    if (['POST', 'PUT'].includes(request.method) && request.body.trim()) {
      try {
        body = JSON.parse(request.body);
      } catch {
        setTab('body');
        setResult({ loading: false, error: 'The body is not valid JSON', response: null });
        return;
      }
    }

    setResult({ loading: true, error: '', response: null });
    try {
      // we call OUR server (the proxy), and it calls the real API for us
      const { data } = await api.post('/proxy', {
        method: request.method,
        url: request.url.trim(),
        headers: toObject(request.headers),
        params: toObject(request.params),
        body,
      });
      setResult({ loading: false, error: '', response: data });
    } catch (err) {
      setResult({
        loading: false,
        error: err.response?.data?.message || 'Could not reach the server',
        response: null,
      });
    }
  };

  return (
    <div>
      <form className="urlbar" onSubmit={handleSend}>
        <select
          value={request.method}
          onChange={(e) => change('method', e.target.value)}
          className="method"
        >
          {METHODS.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <input
          placeholder="https://api.example.com/path"
          value={request.url}
          onChange={(e) => change('url', e.target.value)}
        />
        <button type="submit" disabled={result.loading}>
          {result.loading ? 'Sending...' : 'Send'}
        </button>
      </form>

      <div className="tabs">
        <button type="button" className={tab === 'params' ? 'active' : ''} onClick={() => setTab('params')}>
          Params ({countFilled(request.params)})
        </button>
        <button type="button" className={tab === 'headers' ? 'active' : ''} onClick={() => setTab('headers')}>
          Headers ({countFilled(request.headers)})
        </button>
        <button type="button" className={tab === 'body' ? 'active' : ''} onClick={() => setTab('body')}>
          Body
        </button>
      </div>

      <div className="tab-panel">
        {tab === 'params' && (
          <KeyValueEditor
            rows={request.params}
            onChange={(rows) => change('params', rows)}
            keyPlaceholder="Name (e.g. userId)"
            valuePlaceholder="Value (e.g. 1)"
          />
        )}
        {tab === 'headers' && (
          <KeyValueEditor
            rows={request.headers}
            onChange={(rows) => change('headers', rows)}
            keyPlaceholder="Header (e.g. Accept)"
            valuePlaceholder="Value (e.g. application/json)"
          />
        )}
        {tab === 'body' && (
          <div>
            <textarea
              rows={7}
              placeholder={'{\n  "title": "hello",\n  "userId": 1\n}'}
              value={request.body}
              onChange={(e) => change('body', e.target.value)}
              disabled={!['POST', 'PUT'].includes(request.method)}
            />
            <p className="muted">
              {['POST', 'PUT'].includes(request.method)
                ? 'Write the body as JSON.'
                : 'A body can only be sent with POST or PUT.'}
            </p>
          </div>
        )}
      </div>

      <h3>Response</h3>
      <ResponseViewer result={result} />
    </div>
  );
}
