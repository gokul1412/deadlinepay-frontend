import { useState, useEffect } from 'react';
import { invoiceAPI } from '../utils/api';
import { formatCurrency, formatDate, getUrgencyColor } from '../utils/helpers';
import { Plus, Trash2, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY = { client_name: '', client_email: '', description: '', amount: '', due_date: '', invoice_number: '', notes: '' };

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('all');

  const load = () => {
    setLoading(true);
    invoiceAPI.getAll(filter !== 'all' ? { status: filter } : {})
      .then(res => setInvoices(res.data.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter]);

  const handleSubmit = async () => {
    if (!form.client_name || !form.amount || !form.due_date) return toast.error('Fill required fields');
    setSaving(true);
    try {
      await invoiceAPI.create(form);
      toast.success('Invoice created!');
      setShowModal(false);
      setForm(EMPTY);
      load();
    } catch { toast.error('Failed'); }
    finally { setSaving(false); }
  };

  const handlePay = async (id) => {
    if (!window.confirm('Mark invoice as paid?')) return;
    await invoiceAPI.markPaid(id);
    toast.success('Invoice marked paid ✓');
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete invoice?')) return;
    await invoiceAPI.delete(id);
    toast.success('Deleted');
    load();
  };

  const statusColor = { pending: 'blue', paid: 'green', overdue: 'red', partially_paid: 'orange' };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🧾 Invoices</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16} /> New Invoice</button>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
        {['all', 'pending', 'overdue', 'paid'].map(s => (
          <button key={s} className={`btn ${filter === s ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setFilter(s)}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      <div className="card table-wrap">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
        ) : invoices.length === 0 ? (
          <div className="empty-state"><p>No invoices found.</p></div>
        ) : (
          <table>
            <thead>
              <tr><th>Invoice #</th><th>Client</th><th>Description</th><th>Amount</th><th>Due Date</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {invoices.map(inv => (
                <tr key={inv.id}>
                  <td className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{inv.invoice_number}</td>
                  <td>
                    <strong>{inv.client_name}</strong>
                    {inv.client_email && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{inv.client_email}</div>}
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{inv.description || '-'}</td>
                  <td className="mono" style={{ fontWeight: 700 }}>{formatCurrency(inv.amount)}</td>
                  <td>{formatDate(inv.due_date)}</td>
                  <td><span className={`badge badge-${statusColor[inv.status] || 'blue'}`}>{inv.status.replace('_', ' ')}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      {inv.status !== 'paid' && (
                        <button className="btn btn-success" style={{ padding: '0.3rem 0.7rem' }} onClick={() => handlePay(inv.id)}>
                          <CheckCircle size={14} />
                        </button>
                      )}
                      <button className="btn btn-danger" style={{ padding: '0.3rem 0.7rem' }} onClick={() => handleDelete(inv.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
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
            <h2 className="modal-title">New Invoice</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Client Name *</label>
                  <input className="form-input" placeholder="Client name" value={form.client_name} onChange={e => setForm(f => ({ ...f, client_name: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Client Email</label>
                  <input className="form-input" type="email" placeholder="client@email.com" value={form.client_email} onChange={e => setForm(f => ({ ...f, client_email: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input className="form-input" placeholder="Work description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Amount *</label>
                  <input className="form-input" type="number" placeholder="0" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Due Date *</label>
                  <input className="form-input" type="date" value={form.due_date} onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Invoice Number</label>
                <input className="form-input" placeholder="Auto-generated if empty" value={form.invoice_number} onChange={e => setForm(f => ({ ...f, invoice_number: e.target.value }))} />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                  {saving ? <div className="spinner" /> : 'Create Invoice'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
