'use client';
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Flag = {
  id: string;
  key: string;
  description?: string;
  defaultValue: boolean;
  isEnabled: boolean;
  rules: any[];
};

export default function FlagsPage() {
  const [flags, setFlags] = useState<Flag[]>([]);
  const [toast, setToast] = useState<string| null>(null);

  async function load() {
    const res = await fetch('/api/flags', { cache: 'no-store' });
    const data = await res.json();
    setFlags(data);
  }

  useEffect(() => {
    load();
    const sse = new EventSource('/api/flags/stream');
    sse.addEventListener('update', () => { setToast('Flags updated'); load(); setTimeout(()=>setToast(null), 2000); });
    return () => sse.close();
  }, []);

  return (
    <div className="grid" style={{display:'grid', gap:16}}>
      <div className="card">
        <div className="flex">
          <h2 style={{marginRight:8}}>Flags</h2>
          <Link href="/dashboard/flags/new" className="btn right">New Flag</Link>
        </div>
        <table className="table" style={{marginTop:12}}>
          <thead><tr><th>Key</th><th>Description</th><th>Status</th><th>Default</th><th>Rules</th><th>Actions</th></tr></thead>
          <tbody>
            {flags.map(f => (
              <tr key={f.id}>
                <td className="code">{f.key}</td>
                <td>{f.description}</td>
                <td><span className={`badge ${f.isEnabled?'green':'red'}`}>{f.isEnabled?'enabled':'disabled'}</span></td>
                <td>{String(f.defaultValue)}</td>
                <td><span className="badge">{Array.isArray(f.rules)? f.rules.length : 0}</span></td>
                <td><Link className="btn secondary" href={`/dashboard/flags/${f.id}`}>Edit</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Test Evaluation</h3>
        <EvalPanel flags={flags} />
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function EvalPanel({ flags }: { flags: Flag[] }) {
  const [flagKey, setFlagKey] = useState<string>("");
  const [unitId, setUnitId] = useState<string>("user-123");
  const [attributes, setAttributes] = useState<string>('{"country":"IN","tier":"gold"}');
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    if (!flagKey && flags.length) setFlagKey(flags[0].key);
  }, [flags]);

  const pretty = useMemo(()=> result ? JSON.stringify(result, null, 2) : "", [result]);

  async function run() {
    try {
      const res = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify({ flagKey, unitId, attributes: JSON.parse(attributes||"{}") })
      });
      const data = await res.json();
      setResult(data);
    } catch (e:any) {
      setResult({ error: e?.message || 'Invalid attributes JSON' });
    }
  }

  return (
    <div className="form">
      <div className="row">
        <div>
          <label>Flag</label>
          <select className="input" value={flagKey} onChange={e=>setFlagKey(e.target.value)}>
            {flags.map(f => <option key={f.key} value={f.key}>{f.key}</option>)}
          </select>
        </div>
        <div>
          <label>Unit ID</label>
          <input className="input" value={unitId} onChange={e=>setUnitId(e.target.value)} />
        </div>
      </div>
      <div>
        <label>Attributes (JSON)</label>
        <textarea className="textarea" value={attributes} onChange={e=>setAttributes(e.target.value)} />
      </div>
      <div className="flex">
        <button className="btn" onClick={run}>Evaluate</button>
        {pretty && <pre className="code" style={{marginLeft:'auto', minWidth:240}}>{pretty}</pre>}
      </div>
    </div>
  );
}
