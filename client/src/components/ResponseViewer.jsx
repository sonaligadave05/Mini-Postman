import { useState } from 'react';

const formatSize = (bytes) =>
  bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;

// green for 2xx, amber for 3xx, red for 4xx and 5xx
const statusClass = (status) => (status >= 400 ? 'bad' : status >= 300 ? 'warn' : 'good');

export default function ResponseViewer({ result }) {
  const [tab, setTab] = useState('body');
  const { loading, error, response } = result;

  if (loading) return <div className="panel muted">Sending request...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!response) return <div className="panel muted">The response will appear here. Click Send.</div>;

  // objects are shown as nicely indented JSON, text is shown as it is
  const text =
    typeof response.data === 'string'
      ? response.data
      : JSON.stringify(response.data, null, 2);

  return (
    <div>
      <div className="status-bar">
        <span className={`badge ${statusClass(response.status)}`}>
          {response.status} {response.statusText}
        </span>
        <span className="muted">Time: {response.timeMs} ms</span>
        <span className="muted">Size: {formatSize(response.sizeBytes)}</span>
      </div>

      <div className="tabs">
        <button type="button" className={tab === 'body' ? 'active' : ''} onClick={() => setTab('body')}>
          Body
        </button>
        <button type="button" className={tab === 'headers' ? 'active' : ''} onClick={() => setTab('headers')}>
          Headers ({Object.keys(response.headers || {}).length})
        </button>
      </div>

      {tab === 'body' && <pre className="output">{text || '(empty response)'}</pre>}

      {tab === 'headers' && (
        <div className="output">
          {Object.entries(response.headers || {}).map(([key, value]) => (
            <div className="header-line" key={key}>
              <strong>{key}:</strong> {String(value)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
