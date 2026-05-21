import { useState, useEffect } from "react";
import { dashboardAPI } from "../utils/api";
import {
  formatCurrency,
  formatDate,
  getUrgencyColor,
  getUrgencyLabel,
  CATEGORY_ICONS,
} from "../utils/helpers";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  TrendingUp,
  AlertTriangle,
  Wallet,
  ArrowDownCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import "./Dashboard.css";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI
      .getStats()
      .then((res) => setStats(res.data.data))
      .catch(() => toast.error("Failed to load dashboard"))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div
        style={{ display: "flex", justifyContent: "center", padding: "4rem" }}
      >
        <div className="spinner" />
      </div>
    );
  if (!stats) return null;

  const {
    totalIncome,
    totalDue,
    freeBalance,
    overdueCount,
    upcomingDeadlines,
    pendingInvoices,
    monthlyChart,
  } = stats;
  const healthPercent =
    totalIncome > 0
      ? Math.min(100, Math.round((freeBalance / totalIncome) * 100))
      : 0;

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <span style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
          {new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </span>
      </div>

      {/* Summary Cards */}
      <div className="stats-grid">
        <div className="stat-card income">
          <div className="stat-icon">
            <Wallet size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Monthly Income</span>
            <span className="stat-value mono">
              {formatCurrency(totalIncome)}
            </span>
          </div>
        </div>

        <div className="stat-card obligations">
          <div className="stat-icon">
            <ArrowDownCircle size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Total Due</span>
            <span className="stat-value mono">{formatCurrency(totalDue)}</span>
          </div>
        </div>

        <div
          className={`stat-card balance ${freeBalance >= 0 ? "positive" : "negative"}`}
        >
          <div className="stat-icon">
            <TrendingUp size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Free Balance</span>
            <span className="stat-value mono">
              {formatCurrency(freeBalance)}
            </span>
          </div>
        </div>

        <div className="stat-card expenses">
          <div className="stat-icon">💸</div>
          <div className="stat-info">
            <span className="stat-label">Expenses</span>
            <span className="stat-value mono">
              {formatCurrency(stats.totalExpenses)}
            </span>
          </div>
        </div>

        <div className={`stat-card ${overdueCount > 0 ? "danger" : "safe"}`}>
          <div className="stat-icon">
            <AlertTriangle size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Overdue</span>
            <span className="stat-value mono">{overdueCount} items</span>
          </div>
        </div>
      </div>

      {/* Financial Health Bar */}
      <div className="card health-card">
        <div className="health-header">
          <span className="health-title">Financial Health</span>
          <span
            className="health-percent"
            style={{
              color: healthPercent > 30 ? "var(--green)" : "var(--red)",
            }}
          >
            {healthPercent}% free
          </span>
        </div>
        <div className="health-bar-track">
          <div
            className="health-bar-fill"
            style={{
              width: `${Math.abs(healthPercent)}%`,
              background:
                healthPercent > 30
                  ? "var(--green)"
                  : healthPercent > 10
                    ? "var(--orange)"
                    : "var(--red)",
            }}
          />
        </div>
        <div className="health-labels">
          <span>{formatCurrency(totalDue)} obligations</span>
          <span>{formatCurrency(totalIncome)} income</span>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Upcoming Deadlines */}
        <div className="card">
          <h2 className="section-title">⚡ Upcoming (7 days)</h2>
          {upcomingDeadlines.length === 0 ? (
            <div className="empty-state">
              <p>No upcoming deadlines 🎉</p>
            </div>
          ) : (
            <div className="deadline-list">
              {upcomingDeadlines.map((d) => {
                const color = getUrgencyColor(d.due_date, d.status);
                return (
                  <div key={d.id} className="deadline-item">
                    <span className="deadline-icon">
                      {CATEGORY_ICONS[d.category]}
                    </span>
                    <div className="deadline-info">
                      <span className="deadline-title">{d.title}</span>
                      <span className="deadline-date">
                        {formatDate(d.due_date)}
                      </span>
                    </div>
                    <div className="deadline-right">
                      <span className="deadline-amount mono">
                        {formatCurrency(d.amount)}
                      </span>
                      <span
                        className={`badge badge-${color === "green" ? "green" : color === "orange" ? "orange" : "red"}`}
                      >
                        {getUrgencyLabel(d.due_date, d.status)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Income Chart */}
        <div className="card">
          <h2 className="section-title">📈 Income Trend (6 months)</h2>
          {monthlyChart.length === 0 ? (
            <div className="empty-state">
              <p>No income data yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={monthlyChart}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6c63ff" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#6c63ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="month"
                  stroke="var(--text-muted)"
                  tick={{ fontSize: 11 }}
                />
                <YAxis
                  stroke="var(--text-muted)"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--bg-card)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                  }}
                  formatter={(v) => [formatCurrency(v), "Income"]}
                />
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="#6c63ff"
                  fill="url(#incomeGrad)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="card">
        <h2 className="section-title">📊 Budget vs Expenses</h2>

        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div>
            <p>Income</p>
            <strong>{formatCurrency(totalIncome)}</strong>
          </div>

          <div>
            <p>Expenses</p>
            <strong>{formatCurrency(stats.totalExpenses)}</strong>
          </div>

          <div>
            <p>Free Cash</p>
            <strong>{formatCurrency(freeBalance)}</strong>
          </div>
        </div>
      </div>

      {/* Pending invoices summary */}
      {pendingInvoices?.count > 0 && (
        <div className="card invoice-alert">
          <span>
            📬 You have <strong>{pendingInvoices.count}</strong> pending
            invoice(s) worth{" "}
            <strong className="mono">
              {formatCurrency(pendingInvoices.total)}
            </strong>{" "}
            awaiting payment.
          </span>
        </div>
      )}
    </div>
  );
}
