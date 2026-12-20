// Shows a list of rows, each with a "key" box and a "value" box.
// Used for both Params and Headers.
export default function KeyValueEditor({ rows, onChange, keyPlaceholder, valuePlaceholder }) {
  const update = (index, field, value) =>
    onChange(rows.map((row, i) => (i === index ? { ...row, [field]: value } : row)));

  const addRow = () => onChange([...rows, { key: '', value: '' }]);

  const removeRow = (index) => onChange(rows.filter((_, i) => i !== index));

  return (
    <div>
      {rows.map((row, i) => (
        <div className="kv-row" key={i}>
          <input
            placeholder={keyPlaceholder}
            value={row.key}
            onChange={(e) => update(i, 'key', e.target.value)}
          />
          <input
            placeholder={valuePlaceholder}
            value={row.value}
            onChange={(e) => update(i, 'value', e.target.value)}
          />
          <button type="button" className="icon" onClick={() => removeRow(i)} title="Remove row">
            &times;
          </button>
        </div>
      ))}
      <button type="button" className="ghost" onClick={addRow}>+ Add row</button>
    </div>
  );
}
