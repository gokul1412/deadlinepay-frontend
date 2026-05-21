import { useState, useRef } from "react";
import api from "../utils/api";
import "./BankImport.css";

export default function BankImport() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(); // ✅ for reset

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a file");
      return;
    }

    // ✅ FIX: case-insensitive + PDF support
    const fileName = file.name.toLowerCase();

    if (
      !fileName.endsWith(".csv") &&
      !fileName.endsWith(".xlsx") &&
      !fileName.endsWith(".pdf")
    ) {
      alert("Only CSV, Excel, or PDF files allowed");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);

      const res = await api.post("/bank/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      alert(`Upload successful! Inserted: ${res.data.inserted || 0}`);

      // ✅ reset UI
      setFile(null);
      fileInputRef.current.value = "";

    } catch (err) {
      console.error(err);
      alert("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bank-page">
      <h2 className="page-title">🏦 Bank Statement Import</h2>

      <div className="upload-card">

        {/* FILE INPUT */}
        <label className="file-box">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.pdf"   // ✅ FIXED
            onChange={(e) => setFile(e.target.files[0])}
          />
          <span>{file ? file.name : "Choose CSV, Excel or PDF file"}</span>
        </label>

        {/* FILE PREVIEW */}
        {file && (
          <div className="file-preview">
            <p>📄 {file.name}</p>
            <small>Size: {(file.size / 1024).toFixed(2)} KB</small>
          </div>
        )}

        {/* BUTTON */}
        <button onClick={handleUpload} disabled={loading}>
          {loading ? "Uploading..." : "Upload Statement"}
        </button>
      </div>
    </div>
  );
}