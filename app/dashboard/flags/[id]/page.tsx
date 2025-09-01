'use client';
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function EditFlag() {
  const params = useParams<{id: string}>();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<any>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/flags/${params.id}`);
      const data = await res.json();
      setForm({
        key: data.key,
        description: data.description || '',
        isEnabled: !!data.isEnabled,
        defaultValue: !!data.defaultValue,
        rules: JSON.stringify(data.rules || [], null, 2),
      });
      setLoading(false);
    }
    load();
  }, [params.id]);

  async function save() {
    const body = { ...form, rules: JSON.parse(form.rules||"[]") };
    const res = await fetch(`/api/flags/${params.id}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
    if (res.ok) router.push('/dashboard/flags');
  }

  async function del() {
    if (!confirm('Delete this flag?')) return;
    const res = await fetch(`/api/flags/${params.id}`, { method:'DELETE' });
    if (res.ok) router.push('/dashboard/flags');
  }

  if (loading || !form) return <div className="card">Loading...</div>;

  return (
    <div className="card" style={{maxWidth:720, margin:'0 auto'}}>
      <h2>Edit Flag</h2>
      <div className="form" style={{marginTop:12}}>
        <div className="row">
          <div>
            <label>Key</label>
            <input className="input" value={form.key} onChange={e=>setForm({...form, key:e.target.value})} />
          </div>
          <div>
            <label>Enabled</label>
            <select className="input" value={String(form.isEnabled)} onChange={e=>setForm({...form, isEnabled: e.target.value==='true'})}>
              <option value="true">true</option>
              <option value="false">false</option>
            </select>
          </div>
        </div>
        <div className="row">
          <div>
            <label>Default Value</label>
            <select className="input" value={String(form.defaultValue)} onChange={e=>setForm({...form, defaultValue: e.target.value==='true'})}>
              <option value="true">true</option>
              <option value="false">false</option>
            </select>
          </div>
          <div>
            <label>Description</label>
            <input className="input" value={form.description} onChange={e=>setForm({...form, description:e.target.value})} />
          </div>
        </div>
        <div>
          <label>Rules (JSON array)</label>
          <textarea className="textarea" value={form.rules} onChange={e=>setForm({...form, rules:e.target.value})} />
        </div>
        <div className="flex">
          <button className="btn" onClick={save}>Save</button>
          <button className="btn secondary" onClick={del}>Delete</button>
        </div>
      </div>
    </div>
  );
}
