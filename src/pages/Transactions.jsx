import { useEffect, useState } from "react";
import api from "../utils/api";

export default function Transactions() {
  const [data, setData] = useState([]);

  useEffect(() => {
    api.get("/transactions").then(res => setData(res.data));
  }, []);

  return (
    <div>
      <h2>Transactions</h2>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Description</th>
            <th>Amount</th>
            <th>Category</th>
          </tr>
        </thead>
        <tbody>
          {data.map((t) => (
            <tr key={t.id}>
              <td>{t.transaction_date}</td>
              <td>{t.description}</td>
              <td>{t.amount}</td>
              <td>{t.category || "Uncategorized"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}