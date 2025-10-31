import React, { useState, useEffect } from "react";
import axios from "axios";

function App() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [location, setLocation] = useState("");
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [reportedBy, setReportedBy] = useState("");
  const [message, setMessage] = useState("");

  // ✅ Capture geolocation
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLatitude(pos.coords.latitude);
          setLongitude(pos.coords.longitude);
        },
        (err) => console.warn("Location access denied:", err)
      );
    }
  }, []);

  // ✅ Handle file change
  const handleFileChange = (e) => {
    const selectedFile = e.target.files && e.target.files[0];
    if (!selectedFile) {
      setMessage("⚠️ No file selected!");
      return;
    }

    if (!selectedFile.type.startsWith("image/")) {
      setMessage("❌ Please upload a valid image file!");
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  // ✅ Submit issue
  const handleSubmit = async () => {
    if (!file) return setMessage("📸 Please upload an image!");
    if (!location.trim()) return setMessage("📍 Please enter your location!");
    if (!reportedBy.trim()) return setMessage("👤 Please enter your name!");

    const formData = new FormData();
    formData.append("image", file);
    formData.append("location", location);
    formData.append("reportedBy", reportedBy);
    formData.append("latitude", latitude || "");
    formData.append("longitude", longitude || "");

    try {
      const res = await axios.post(
        "http://localhost:5000/api/issues/report",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      setMessage(`✅ Issue reported as: ${res.data.category}`);
      setFile(null);
      setPreview(null);
      setLocation("");
      setReportedBy("");
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to report issue. Try again.");
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>🌆 CivicLens – Citizen Dashboard</h2>
        <p style={styles.subtitle}>
          Report civic issues like garbage, potholes, or damaged roads.
        </p>

        {/* Upload section */}
        <div style={styles.uploadSection}>
          <label style={styles.uploadLabel}>
            📷 Upload or Capture Image
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              style={styles.fileInput}
            />
          </label>
        </div>

        {/* Image preview */}
        {preview && (
          <div style={styles.previewContainer}>
            <img src={preview} alt="Preview" style={styles.previewImage} />
          </div>
        )}

        {/* Input fields */}
        <input
          type="text"
          placeholder="👤 Your Name"
          value={reportedBy}
          onChange={(e) => setReportedBy(e.target.value)}
          style={styles.input}
        />

        <input
          type="text"
          placeholder="📍 Enter location (e.g. Sector 12, Delhi)"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          style={styles.input}
        />

        <div style={styles.coordsBox}>
          <p>🌐 Latitude: {latitude ? latitude.toFixed(5) : "Fetching..."}</p>
          <p>🌐 Longitude: {longitude ? longitude.toFixed(5) : "Fetching..."}</p>
        </div>

        <button onClick={handleSubmit} style={styles.button}>
          🚀 Submit Report
        </button>

        {message && <p style={styles.message}>{message}</p>}
      </div>
    </div>
  );
}

// 🎨 Inline modern styles
const styles = {
  container: {
    background: "linear-gradient(135deg, #1f4037, #99f2c8)",
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: "20px",
    padding: "30px 40px",
    maxWidth: "400px",
    width: "100%",
    boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
    textAlign: "center",
    transition: "transform 0.3s ease",
  },
  title: {
    color: "#007BFF",
    marginBottom: "10px",
  },
  subtitle: {
    color: "#444",
    fontSize: "14px",
    marginBottom: "25px",
  },
  uploadSection: {
    marginBottom: "15px",
  },
  uploadLabel: {
    background: "#007BFF",
    color: "white",
    padding: "10px 15px",
    borderRadius: "10px",
    cursor: "pointer",
    display: "inline-block",
    transition: "background 0.3s ease",
  },
  fileInput: {
    display: "none",
  },
  previewContainer: {
    marginTop: 15,
  },
  previewImage: {
    width: "100%",
    maxWidth: "300px",
    borderRadius: "15px",
    boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
  },
  input: {
    width: "100%",
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    margin: "10px 0",
    outline: "none",
    fontSize: "14px",
  },
  coordsBox: {
    background: "#f1f1f1",
    padding: "10px",
    borderRadius: "10px",
    fontSize: "13px",
    color: "#333",
    marginBottom: "15px",
  },
  button: {
    background: "linear-gradient(90deg, #007BFF, #00C6FF)",
    color: "white",
    border: "none",
    padding: "12px 20px",
    borderRadius: "10px",
    cursor: "pointer",
    fontSize: "16px",
    transition: "transform 0.2s ease",
  },
  message: {
    marginTop: "20px",
    fontWeight: "bold",
    color: "#333",
  },
};

export default App;
