import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard,
  Calendar,
  Wallet,
  FileText,
  Building2,
  LogOut,
  Bell,
} from "lucide-react";
import "./Layout.css";

const navSections = [
  {
    title: "Overview",
    items: [{ to: "/", icon: LayoutDashboard, label: "Dashboard", end: true }],
  },
  {
    title: "Core",
    items: [
      { to: "/deadlines", icon: Calendar, label: "Deadlines" },
      { to: "/income", icon: Wallet, label: "Income" },
      { to: "/invoices", icon: FileText, label: "Invoices" },
      { to: "/loans", icon: Building2, label: "Loans & EMI" },
    ],
  },
  {
    title: "Finance Tools",
    items: [
      { to: "/transactions", icon: Wallet, label: "Transactions" },
      { to: "/bank-import", icon: FileText, label: "Bank Import" },
      { to: "/budgets", icon: Calendar, label: "Budgets" },
    ],
  },
];
export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-icon">⏰</span>
          <span className="brand-name">DeadlinePay</span>
        </div>

        <nav className="sidebar-nav">
          {navSections.map((section, idx) => (
            <div key={idx} className="nav-section">
              <span className="nav-section-title">{section.title}</span>

              {section.items.map(({ to, icon: Icon, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `nav-item ${isActive ? "active" : ""}`
                  }
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="user-details">
              <span className="user-name">{user?.name}</span>
              <span className="user-email">{user?.email}</span>
            </div>
          </div>
          <button className="btn btn-ghost logout-btn" onClick={handleLogout}>
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
