import { useState } from "react";
import api from "../utils/api";
import "./Budget.css";

export default function Budgets() {
  const [income, setIncome] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (!income) {
      alert("Enter income");
      return;
    }

    try {
      setLoading(true);
      const res = await api.post("/budgets/generate", { income });
      setResult(res.data);
    } catch (err) {
      console.error(err);
      alert("Error generating budget");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="budget-page">
      <h2 className="page-title">💰 Budget Planner</h2>

      {/* INPUT CARD */}
      <div className="budget-card input-card">
        <input
          type="number"
          placeholder="Enter Monthly Income"
          value={income}
          onChange={(e) => setIncome(e.target.value)}
        />

        <button onClick={generate} disabled={loading}>
          {loading ? "Generating..." : "Generate Budget"}
        </button>
      </div>

      {/* RESULT */}
      {result && (
        <div className="budget-card result-card">
          <h3>Recommended Allocation</h3>

          <div className="budget-grid">
            <div className="budget-item rent">
              <span>🏠 Rent</span>
              <strong>₹{result.rent}</strong>
            </div>

            <div className="budget-item food">
              <span>🍔 Food</span>
              <strong>₹{result.food}</strong>
            </div>

            <div className="budget-item savings">
              <span>💰 Savings</span>
              <strong>₹{result.savings}</strong>
            </div>

            <div className="budget-item transport">
              <span>🚗 Transport</span>
              <strong>₹{result.transport}</strong>
            </div>
          </div>

          {/* FREE CASH HIGHLIGHT */}
          <div className="free-cash">
            <span>💵 Free Cash</span>
            <h2>₹{result.free_cash}</h2>
          </div>
        </div>
      )}
    </div>
  );
}