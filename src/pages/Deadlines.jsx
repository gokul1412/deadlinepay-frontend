import { useState, useEffect } from 'react';
import { deadlineAPI } from '../utils/api';
import { formatCurrency, formatDate, getUrgencyColor, getUrgencyLabel, CATEGORY_ICONS } from '../utils/helpers';
import { Plus, Trash2, CheckCircle, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = ['rent', 'loan', 'credit_card', 'utility', 'subscription', 'insurance', 'tax', 'other'];
const EMPTY_FORM = { title: '', category: 'rent', amount: '', due_date: '', is_recurring: false, recurrence: 'monthly', reminder_days: 3, notes: '' };

export default function Deadlines() {
  const [deadlines, setDeadlines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [filter, setFilter] = useState('all');
  const [saving, setSaving] = useState(false);

  const load = (status) => {
    setLoading(true);
    deadlineAPI.getAll(status !== 'all' ? { status } : {})
      .then(res => setDeadlines(res.data.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(filter); }, [filter]);

  const handleSubmit = async () => {
    if (!form.title || !form.amount || !form.due_date) return toast.error('Fill required fields');
    setSaving(true);
    try {
      await deadlineAPI.create(form);
      toast.success('Deadline added!');
      setShowModal(false);
      setForm(EMPTY_FORM);
      load(filter);
    } catch { toast.error('Failed to add'); }
    finally { setSaving(false); }
  };

  const handlePay = async (id) => {
    if (!window.confirm('Mark as paid?')) return;
    try {
      await deadlineAPI.markPaid(id, {});
      toast.success('Marked as paid ✓');
      load(filter);
    } catch { toast.error('Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this deadline?')) return;
    try {
      await deadlineAPI.delete(id);
      toast.success('Deleted');
      load(filter);
    } catch { toast.error('Failed'); }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">📅 Deadlines</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Add Deadline
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        {['all', 'pending', 'overdue', 'paid'].map(s => (
          <button key={s} className={`btn ${filter === s ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setFilter(s)}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      <div className="card table-wrap">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
        ) : deadlines.length === 0 ? (
          <div className="empty-state"><p>No deadlines found. Add your first one!</p></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Category</th>
                <th>Title</th>
                <th>Amount</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {deadlines.map(d => {
                const color = getUrgencyColor(d.due_date, d.status);
                return (
                  <tr key={d.id}>
                    <td><span style={{ fontSize: '1.2rem' }}>{CATEGORY_ICONS[d.category]}</span> {d.category.replace('_', ' ')}</td>
                    <td><strong>{d.title}</strong>{d.is_recurring && <span className="badge badge-blue" style={{ marginLeft: 6 }}>Recurring</span>}</td>
                    <td className="mono">{formatCurrency(d.amount)}</td>
                    <td>{formatDate(d.due_date)}</td>
                    <td>
                      <span className={`badge badge-${color === 'green' ? (d.status === 'paid' ? 'green' : 'blue') : color === 'orange' ? 'orange' : 'red'}`}>
                        {getUrgencyLabel(d.due_date, d.status)}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        {d.status !== 'paid' && (
                          <button className="btn btn-success" style={{ padding: '0.3rem 0.7rem' }} onClick={() => handlePay(d.id)}>
                            <CheckCircle size={14} />
                          </button>
                        )}
                        <button className="btn btn-danger" style={{ padding: '0.3rem 0.7rem' }} onClick={() => handleDelete(d.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <h2 className="modal-title">Add Deadline</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input className="form-input" placeholder="e.g. House Rent" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select className="form-input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_ICONS[c]} {c.replace('_', ' ')}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Amount *</label>
                  <input className="form-input" type="number" placeholder="0" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Due Date *</label>
                  <input className="form-input" type="date" value={form.due_date} onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Remind (days before)</label>
                  <input className="form-input" type="number" value={form.reminder_days} onChange={e => setForm(f => ({ ...f, reminder_days: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.is_recurring} onChange={e => setForm(f => ({ ...f, is_recurring: e.target.checked }))} />
                  <span className="form-label" style={{ margin: 0 }}>Recurring payment</span>
                </label>
              </div>
              {form.is_recurring && (
                <div className="form-group">
                  <label className="form-label">Recurrence</label>
                  <select className="form-input" value={form.recurrence} onChange={e => setForm(f => ({ ...f, recurrence: e.target.value }))}>
                    <option value="monthly">Monthly</option>
                    <option value="weekly">Weekly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              )}
              <div className="form-group">
                <label className="form-label">Notes</label>
                <input className="form-input" placeholder="Optional notes" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                  {saving ? <div className="spinner" /> : 'Add Deadline'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
