import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Layout from "./components/common/Layout";
import Dashboard from "./pages/Dashboard";
import Deadlines from "./pages/Deadlines";
import Income from "./pages/Income";
import Invoices from "./pages/Invoices";
import Loans from "./pages/Loans";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Transactions from "./pages/Transactions";
import BankImport from "./pages/BankImport";
import Budgets from "./pages/Budgets";
import "./index.css";

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
};

const PublicRoute = ({ children }) => {
  const { user } = useAuth();
  return !user ? children : <Navigate to="/" />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="deadlines" element={<Deadlines />} />
        <Route path="income" element={<Income />} />
        <Route path="invoices" element={<Invoices />} />
        <Route path="loans" element={<Loans />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="bank-import" element={<BankImport />} />
        <Route path="budgets" element={<Budgets />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      </Router>
    </AuthProvider>
  );
}

export default App;
