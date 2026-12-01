import { useEffect, useMemo, useState } from 'react';
import { Wallet, TrendingUp, TrendingDown, Clock, Plus, Search, Download, Trash2, Pencil, RefreshCw } from 'lucide-react';

const API = 'http://localhost:8080/api/transactions';
const emptyForm = { description:'', category:'Sales', amount:'', transactionDate:new Date().toISOString().slice(0,10), type:'INCOME', status:'COMPLETED', referenceCode:'' };
const money = n => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(Number(n||0));

export default function App() {
  const [items,setItems] = useState([]);
  const [summary,setSummary] = useState({});
  const [form,setForm] = useState(emptyForm);
  const [editing,setEditing] = useState(null);
  const [search,setSearch] = useState('');
  const [type,setType] = useState('');
  const [status,setStatus] = useState('');
  const [error,setError] = useState('');
  const [loading,setLoading] = useState(false);

  async function load() {
    setLoading(true); setError('');
    try {
      const params = new URLSearchParams();
      if(search) params.set('search',search);
      if(type) params.set('type',type);
      if(status) params.set('status',status);
      const [a,b] = await Promise.all([fetch(`${API}?${params}`),fetch(`${API}/summary`)]);
      if(!a.ok || !b.ok) throw new Error('Could not load data. Check that the backend and database are running.');
      setItems(await a.json()); setSummary(await b.json());
    } catch(e) { setError(e.message); }
    finally { setLoading(false); }
  }
  useEffect(()=>{ load(); },[search,type,status]);

  async function submit(e) {
    e.preventDefault(); setError('');
    const payload = {...form, amount:Number(form.amount)};
    try {
      const response = await fetch(editing ? `${API}/${editing}` : API, {
        method:editing?'PUT':'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload)
      });
      const data = response.status===204 ? null : await response.json();
      if(!response.ok) throw new Error(data?.error || 'Unable to save transaction');
      setForm(emptyForm); setEditing(null); load();
    } catch(e) { setError(e.message); }
  }
  function edit(item) {
    setEditing(item.id);
    setForm({...item, amount:String(item.amount), transactionDate:item.transactionDate});
    window.scrollTo({top:0,behavior:'smooth'});
  }
  async function remove(id) {
    if(!confirm('Delete this transaction?')) return;
    try { const r=await fetch(`${API}/${id}`,{method:'DELETE'}); if(!r.ok) throw new Error('Delete failed'); load(); }
    catch(e) { setError(e.message); }
  }
  function exportCsv() { window.location.href=`${API}/export`; }

  return <div className="app">
    <header className="topbar"><div className="brand"><div className="logo"><Wallet size={22}/></div><div><b>Smart Finance</b><small>Transaction management</small></div></div><button className="outline" onClick={load}><RefreshCw size={16}/> Refresh</button></header>
    <main>
      <section className="welcome"><div><p className="eyebrow">BUSINESS OVERVIEW</p><h1>Financial dashboard</h1><p className="muted">Track transactions and understand your business cash flow.</p></div><button onClick={exportCsv} className="secondary"><Download size={16}/> Export CSV</button></section>
      {error && <div className="error">{error}</div>}
      <section className="cards">
        <Stat icon={<Wallet/>} label="Completed income" value={money(summary.totalIncome)} />
        <Stat icon={<TrendingDown/>} label="Completed expenses" value={money(summary.totalExpenses)} />
        <Stat icon={<TrendingUp/>} label="Net balance" value={money(summary.netBalance)} />
        <Stat icon={<Clock/>} label="Pending transactions" value={summary.pendingCount ?? 0} />
      </section>
      <section className="panel">
        <div className="panel-title"><div><h2>{editing?'Edit transaction':'Add transaction'}</h2><p className="muted">Enter a financial record below.</p></div></div>
        <form className="form-grid" onSubmit={submit}>
          <label>Description<input required maxLength="100" placeholder="e.g. Office supplies" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
          <label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{['Sales','Services','Salary','Rent','Utilities','Travel','Supplies','Other'].map(x=><option key={x}>{x}</option>)}</select></label>
          <label>Amount (₹)<input required type="number" min="0.01" step="0.01" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/></label>
          <label>Date<input required type="date" value={form.transactionDate} onChange={e=>setForm({...form,transactionDate:e.target.value})}/></label>
          <label>Transaction type<select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option>INCOME</option><option>EXPENSE</option></select></label>
          <label>Status<select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option>COMPLETED</option><option>PENDING</option><option>FAILED</option></select></label>
          <label className="wide">Reference code (optional)<input placeholder="e.g. INV-1008" value={form.referenceCode} onChange={e=>setForm({...form,referenceCode:e.target.value})}/></label>
          <div className="form-actions wide"><button type="submit"><Plus size={16}/>{editing?'Update transaction':'Save transaction'}</button>{editing&&<button type="button" className="outline" onClick={()=>{setEditing(null);setForm(emptyForm)}}>Cancel</button>}</div>
        </form>
      </section>
      <section className="panel">
        <div className="table-heading"><div><h2>Transaction history</h2><p className="muted">{items.length} records shown</p></div><div className="filters"><div className="search"><Search size={16}/><input placeholder="Search description or reference" value={search} onChange={e=>setSearch(e.target.value)}/></div><select value={type} onChange={e=>setType(e.target.value)}><option value="">All types</option><option>INCOME</option><option>EXPENSE</option></select><select value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option><option>COMPLETED</option><option>PENDING</option><option>FAILED</option></select></div></div>
        <div className="table-wrap"><table><thead><tr><th>Transaction</th><th>Date</th><th>Category</th><th>Type</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead><tbody>
          {items.map(x=><tr key={x.id}><td><b>{x.description}</b><small>{x.referenceCode || `TRX-${x.id}`}</small></td><td>{x.transactionDate}</td><td>{x.category}</td><td><span className={x.type==='INCOME'?'income':'expense'}>{x.type}</span></td><td className="amount">{money(x.amount)}</td><td><span className={`status ${x.status.toLowerCase()}`}>{x.status}</span></td><td><button className="icon-btn" title="Edit" onClick={()=>edit(x)}><Pencil size={16}/></button><button className="icon-btn danger" title="Delete" onClick={()=>remove(x.id)}><Trash2 size={16}/></button></td></tr>)}
          {!items.length&&<tr><td colSpan="7" className="empty">{loading?'Loading…':'No transactions found. Add your first record above.'}</td></tr>}
        </tbody></table></div>
      </section>
      <footer>Smart Financial Transaction Platform <span>Educational demo · Synthetic data only</span></footer>
    </main>
  </div>;
}
function Stat({icon,label,value}) { return <div className="stat"><div className="stat-icon">{icon}</div><div><p>{label}</p><strong>{value}</strong></div></div>; }
