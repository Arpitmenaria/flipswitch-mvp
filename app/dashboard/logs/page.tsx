'use client';
import { useEffect, useState } from "react";

type Log = { id: string; action: string; createdAt: string; flagId: string; };

export default function LogsPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [flags, setFlags] = useState<any[]>([]);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    Promise.all([fetch('/api/flags').then(r=>r.json()), fetch('/api/logs').then(r=>r.json())]).then(([f,l])=>{
      setFlags(f); setLogs(l);
    });
  }, []);

  const filtered = logs.filter(l => filter==='all' ? true : l.flagId===filter);

  return (
    <div className="card">
      <div className="flex">
        <h2>Audit Logs</h2>
        <select className="input right" style={{maxWidth:260}} value={filter} onChange={e=>setFilter(e.target.value)}>
          <option value="all">All flags</option>
          {flags.map((f:any)=> <option key={f.id} value={f.id}>{f.key}</option>)}
        </select>
      </div>
      <table className="table" style={{marginTop:12}}>
        <thead><tr><th>Time</th><th>Flag</th><th>Action</th></tr></thead>
        <tbody>
          {filtered.map((l)=>{
            const flag = flags.find((f:any)=>f.id===l.flagId);
            return <tr key={l.id}>
              <td>{new Date(l.createdAt).toLocaleString()}</td>
              <td className="code">{flag?.key || l.flagId}</td>
              <td><span className="badge">{l.action}</span></td>
            </tr>
          })}
        </tbody>
      </table>
    </div>
  );
}
