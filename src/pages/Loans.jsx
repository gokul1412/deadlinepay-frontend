import { useState, useEffect } from 'react';
import { loanAPI } from '../utils/api';
import { formatCurrency, formatDate } from '../utils/helpers';
import { Plus, Trash2, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';

const LOAN_TYPES = ['home', 'car', 'education', 'personal', 'other'];
const LOAN_ICONS = { home: '🏠', car: '🚗', education: '🎓', personal: '👤', other: '🏦' };
const EMPTY = { lender_name: '', loan_type: 'personal', principal_amount: '', interest_rate: '', emi_amount: '', start_date: '', end_date: '', next_due_date: '', notes: '' };

export default function Loans() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    loanAPI.getAll().then(res => setLoans(res.data.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async () => {
    if (!form.lender_name || !form.principal_amount || !form.emi_amount || !form.next_due_date) {
      return toast.error('Fill required fields');
    }
    setSaving(true);
    try {
      await loanAPI.create(form);
      toast.success('Loan added!');
      setShowModal(false);
      setForm(EMPTY);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to add loan'); }
    finally { setSaving(false); }
  };

  const handlePayEMI = async (id, lenderName) => {
    if (!window.confirm(`Pay EMI for ${lenderName}?`)) return;
    try {
      await loanAPI.payEMI(id, {});
      toast.success('EMI paid! Next date updated ✓');
      load();
    } catch { toast.error('Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this loan?')) return;
    await loanAPI.delete(id);
    toast.success('Deleted');
    load();
  };

  const getProgress = (loan) => {
    if (!loan.principal_amount) return 0;
    return Math.min(100, Math.round((parseFloat(loan.total_paid) / parseFloat(loan.principal_amount)) * 100));
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🏦 Loans & EMI</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16} /> Add Loan</button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
      ) : loans.length === 0 ? (
        <div className="card"><div className="empty-state"><p>No loans tracked. Add one to monitor EMI deadlines!</p></div></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
          {loans.map(loan => {
            const progress = getProgress(loan);
            return (
              <div key={loan.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div>
                    <div style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>{LOAN_ICONS[loan.loan_type]}</div>
                    <div style={{ fontWeight: 700, fontSize: '1rem' }}>{loan.lender_name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{loan.loan_type} loan</div>
                  </div>
                  <span className={`badge ${loan.status === 'active' ? 'badge-green' : loan.status === 'completed' ? 'badge-blue' : 'badge-red'}`}>
                    {loan.status}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Principal</div>
                    <div className="mono" style={{ fontWeight: 700 }}>{formatCurrency(loan.principal_amount)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>EMI</div>
                    <div className="mono" style={{ fontWeight: 700, color: 'var(--orange)' }}>{formatCurrency(loan.emi_amount)}/mo</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Next Due</div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{formatDate(loan.next_due_date)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Interest</div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{loan.interest_rate}% p.a.</div>
                  </div>
                </div>

                {/* Progress bar */}
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                    <span>Paid {formatCurrency(loan.total_paid)}</span>
                    <span>{progress}%</span>
                  </div>
                  <div style={{ height: 6, background: 'var(--bg-secondary)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${progress}%`, background: 'var(--accent)', borderRadius: 3, transition: 'width 0.5s ease' }} />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {loan.status === 'active' && (
                    <button className="btn btn-success" style={{ flex: 1, justifyContent: 'center' }} onClick={() => handlePayEMI(loan.id, loan.lender_name)}>
                      <CreditCard size={14} /> Pay EMI
                    </button>
                  )}
                  <button className="btn btn-danger" style={{ padding: '0.6rem 0.8rem' }} onClick={() => handleDelete(loan.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <h2 className="modal-title">Add Loan / EMI</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Lender Name *</label>
                  <input className="form-input" placeholder="e.g. SBI, HDFC" value={form.lender_name} onChange={e => setForm(f => ({ ...f, lender_name: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Loan Type</label>
                  <select className="form-input" value={form.loan_type} onChange={e => setForm(f => ({ ...f, loan_type: e.target.value }))}>
                    {LOAN_TYPES.map(t => <option key={t} value={t}>{LOAN_ICONS[t]} {t}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Principal Amount</label>
                  <input className="form-input" type="number" placeholder="Total loan amount" value={form.principal_amount} onChange={e => setForm(f => ({ ...f, principal_amount: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Interest Rate (%)</label>
                  <input className="form-input" type="number" placeholder="e.g. 8.5" value={form.interest_rate} onChange={e => setForm(f => ({ ...f, interest_rate: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">EMI Amount * (per month)</label>
                <input className="form-input" type="number" placeholder="Monthly EMI" value={form.emi_amount} onChange={e => setForm(f => ({ ...f, emi_amount: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Start Date</label>
                  <input className="form-input" type="date" value={form.start_date} onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Next Due Date *</label>
                  <input className="form-input" type="date" value={form.next_due_date} onChange={e => setForm(f => ({ ...f, next_due_date: e.target.value }))} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                  {saving ? <div className="spinner" /> : 'Add Loan'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
