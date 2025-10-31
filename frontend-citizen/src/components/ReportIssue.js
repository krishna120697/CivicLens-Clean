import React, { useState } from "react";
import axios from "axios";

const ReportIssue = () => {
  const [image, setImage] = useState(null);
  const [location, setLocation] = useState("");
  const [reportedBy, setReportedBy] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image || !location || !reportedBy) {
      setMessage("⚠️ Please fill all fields and upload an image.");
      return;
    }

    const formData = new FormData();
    formData.append("image", image);
    formData.append("location", location);
    formData.append("reportedBy", reportedBy);

    try {
      setLoading(true);
      setMessage("");

      const res = await axios.post(
        "http://localhost:5000/api/issues/report",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      setMessage("✅ Issue Reported Successfully!");
      console.log("Response:", res.data);
      setImage(null);
      setLocation("");
      setReportedBy("");
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to report issue. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>🗳️ Report a Civic Issue</h2>
      <form onSubmit={handleSubmit} style={styles.form}>
        <label style={styles.label}>📍 Location:</label>
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Enter location"
          style={styles.input}
        />

        <label style={styles.label}>👤 Reported By:</label>
        <input
          type="text"
          value={reportedBy}
          onChange={(e) => setReportedBy(e.target.value)}
          placeholder="Your name"
          style={styles.input}
        />

        <label style={styles.label}>📸 Upload Image:</label>
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => setImage(e.target.files[0])}
          style={styles.fileInput}
        />

        <button type="submit" style={styles.button} disabled={loading}>
          {loading ? "Uploading..." : "Submit Issue"}
        </button>
      </form>

      {message && <p style={styles.message}>{message}</p>}
    </div>
  );
};

// Inline CSS styles
const styles = {
  container: {
    maxWidth: "400px",
    margin: "50px auto",
    padding: "20px",
    borderRadius: "12px",
    background: "#f4f7fb",
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
    textAlign: "center",
  },
  heading: { color: "#333" },
  form: { display: "flex", flexDirection: "column", gap: "10px" },
  label: { fontWeight: "bold" },
  input: {
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #ccc",
  },
  fileInput: { marginTop: "10px" },
  button: {
    padding: "10px",
    background: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  },
  message: { marginTop: "15px", fontWeight: "bold" },
};

export default ReportIssue;
