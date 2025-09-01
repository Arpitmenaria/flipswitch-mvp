'use client';
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function NewFlag() {
  const [key, setKey] = useState('');
  const [description, setDescription] = useState('');
  const [isEnabled, setIsEnabled] = useState(true);
  const [defaultValue, setDefaultValue] = useState(false);
  const [rules, setRules] = useState('[{"attribute":"country","comparator":"=","value":"IN","rolloutPercentage":100}]');
  const router = useRouter();

  async function create() {
    const body = { key, description, isEnabled, defaultValue, rules: JSON.parse(rules||"[]") };
    const res = await fetch('/api/flags', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
    if (res.ok) router.push('/dashboard/flags');
  }

  return (
    <div className="card" style={{maxWidth:720, margin:'0 auto'}}>
      <h2>New Flag</h2>
      <div className="form" style={{marginTop:12}}>
        <div className="row">
          <div>
            <label>Key</label>
            <input className="input" value={key} onChange={e=>setKey(e.target.value)} placeholder="my-flag-key" />
          </div>
          <div>
            <label>Enabled</label>
            <select className="input" value={String(isEnabled)} onChange={e=>setIsEnabled(e.target.value==='true')}>
              <option value="true">true</option>
              <option value="false">false</option>
            </select>
          </div>
        </div>
        <div className="row">
          <div>
            <label>Default Value</label>
            <select className="input" value={String(defaultValue)} onChange={e=>setDefaultValue(e.target.value==='true')}>
              <option value="true">true</option>
              <option value="false">false</option>
            </select>
          </div>
          <div>
            <label>Description</label>
            <input className="input" value={description} onChange={e=>setDescription(e.target.value)} />
          </div>
        </div>
        <div>
          <label>Rules (JSON array)</label>
          <textarea className="textarea" value={rules} onChange={e=>setRules(e.target.value)} />
        </div>
        <div className="flex">
          <button className="btn" onClick={create}>Create</button>
        </div>
      </div>
    </div>
  );
}
