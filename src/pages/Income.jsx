import { useState, useEffect } from 'react';
import { incomeAPI } from '../utils/api';
import { formatCurrency, formatDate, INCOME_TYPE_ICONS } from '../utils/helpers';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY = { title: '', type: 'salary', amount: '', received_date: '', is_recurring: false, recurrence: 'monthly', notes: '' };

export default function Income() {
  const [income, setIncome] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([incomeAPI.getAll(), incomeAPI.getSummary()])
      .then(([inc, sum]) => { setIncome(inc.data.data); setSummary(sum.data.data); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async () => {
    if (!form.title || !form.amount || !form.received_date) return toast.error('Fill required fields');
    setSaving(true);
    try {
      await incomeAPI.add(form);
      toast.success('Income added!');
      setShowModal(false);
      setForm(EMPTY);
      load();
    } catch { toast.error('Failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete?')) return;
    await incomeAPI.delete(id);
    toast.success('Deleted');
    load();
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">💰 Income</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16} /> Add Income</button>
      </div>

      {summary && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.25rem' }}>
          {[
            { label: 'Total Income', value: summary.totalIncome, color: 'var(--green)' },
            { label: 'Total Due', value: summary.totalDue, color: 'var(--red)' },
            { label: 'Free Balance', value: summary.freeBalance, color: summary.freeBalance >= 0 ? 'var(--green)' : 'var(--red)' },
          ].map(s => (
            <div key={s.label} className="card" style={{ borderLeft: `3px solid ${s.color}` }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.4rem' }}>{s.label}</div>
              <div className="mono" style={{ fontSize: '1.4rem', fontWeight: 800, color: s.color }}>{formatCurrency(s.value)}</div>
            </div>
          ))}
        </div>
      )}

      <div className="card table-wrap">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
        ) : income.length === 0 ? (
          <div className="empty-state"><p>No income recorded yet. Add your first entry!</p></div>
        ) : (
          <table>
            <thead>
              <tr><th>Type</th><th>Title</th><th>Amount</th><th>Date</th><th>Recurring</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {income.map(i => (
                <tr key={i.id}>
                  <td>{INCOME_TYPE_ICONS[i.type]} {i.type}</td>
                  <td><strong>{i.title}</strong></td>
                  <td className="mono" style={{ color: 'var(--green)', fontWeight: 700 }}>{formatCurrency(i.amount)}</td>
                  <td>{formatDate(i.received_date)}</td>
                  <td>{i.is_recurring ? <span className="badge badge-blue">{i.recurrence}</span> : '-'}</td>
                  <td>
                    <button className="btn btn-danger" style={{ padding: '0.3rem 0.7rem' }} onClick={() => handleDelete(i.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <h2 className="modal-title">Add Income</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input className="form-input" placeholder="e.g. Monthly Salary" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select className="form-input" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                    {['salary', 'freelance', 'business', 'rental', 'other'].map(t => (
                      <option key={t} value={t}>{INCOME_TYPE_ICONS[t]} {t}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Amount *</label>
                  <input className="form-input" type="number" placeholder="0" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Date Received *</label>
                <input className="form-input" type="date" value={form.received_date} onChange={e => setForm(f => ({ ...f, received_date: e.target.value }))} />
              </div>
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.is_recurring} onChange={e => setForm(f => ({ ...f, is_recurring: e.target.checked }))} />
                  <span className="form-label" style={{ margin: 0 }}>Recurring income</span>
                </label>
              </div>
              <div className="form-group">
                <label className="form-label">Notes</label>
                <input className="form-input" placeholder="Optional" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                  {saving ? <div className="spinner" /> : 'Add Income'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
