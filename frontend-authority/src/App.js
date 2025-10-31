import React, { useState, useEffect } from "react";
import axios from "axios";
import { MapContainer, TileLayer, Marker, Polyline, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix missing marker icons in leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

function App() {
  const [issues, setIssues] = useState([]);
  const [showIssues, setShowIssues] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [route, setRoute] = useState([]);

  // Fetch issues from backend
  const fetchIssues = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/issues");
      setIssues(res.data);
    } catch (err) {
      console.error("Error fetching issues:", err);
    }
  };

  // Handle status update
  const updateStatus = async (id, newStatus) => {
    try {
      const res = await axios.patch(`http://localhost:5000/api/issues/${id}`, {
        status: newStatus,
      });
      setIssues((prev) =>
        prev.map((issue) => (issue._id === id ? res.data : issue))
      );
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  // Generate a simple optimal route (sorted by lat/lon for demo)
  const showOptimalRoute = () => {
    const points = issues
      .filter((i) => i.latitude && i.longitude)
      .map((i) => [i.latitude, i.longitude])
      .sort((a, b) => a[0] - b[0]);
    setRoute(points);
    setShowMap(true);
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>🏛️ CivicLens – Authority Dashboard</h2>
        <p style={styles.subtitle}>
          Manage civic issues efficiently and monitor optimal cleanup routes.
        </p>

        <div style={styles.buttonGroup}>
          <button style={styles.primaryBtn} onClick={() => { fetchIssues(); setShowIssues(!showIssues); }}>
            📋 {showIssues ? "Hide Issues" : "View Reported Issues"}
          </button>
          <button style={styles.routeBtn} onClick={showOptimalRoute}>
            🗺️ Show Optimal Route
          </button>
        </div>

        {/* Issues Table */}
        {showIssues && (
          <div style={styles.tableContainer}>
            <h3 style={{ color: "#007BFF", marginBottom: "10px" }}>Reported Issues</h3>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Reported By</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {issues.map((issue) => (
                  <tr key={issue._id}>
                    <td>
                      <img
                        src={`http://localhost:5000/${issue.imageUrl}`}
                        alt="issue"
                        width="60"
                        style={{ borderRadius: "8px" }}
                      />
                    </td>
                    <td>{issue.category}</td>
                    <td>{issue.location}</td>
                    <td>{issue.reportedBy}</td>
                    <td>{issue.status}</td>
                    <td>
                      <select
                        value={issue.status}
                        onChange={(e) => updateStatus(issue._id, e.target.value)}
                        style={styles.dropdown}
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Map Section */}
        {showMap && (
          <div style={styles.mapContainer}>
            <MapContainer
              center={[28.6139, 77.209]}
              zoom={11}
              style={{ height: "400px", width: "100%", borderRadius: "15px" }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution="© OpenStreetMap contributors"
              />
              {issues.map(
                (issue) =>
                  issue.latitude &&
                  issue.longitude && (
                    <Marker
                      key={issue._id}
                      position={[issue.latitude, issue.longitude]}
                    >
                      <Popup>
                        <b>{issue.category}</b> <br />
                        {issue.location} <br />
                        Reported by: {issue.reportedBy}
                      </Popup>
                    </Marker>
                  )
              )}
              {route.length > 1 && (
                <Polyline positions={route} color="blue" />
              )}
            </MapContainer>
          </div>
        )}
      </div>
    </div>
  );
}

// 🌈 Elegant Styling
const styles = {
  container: {
    background: "linear-gradient(135deg, #283E51, #4B79A1)",
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    padding: "40px 20px",
  },
  card: {
    background: "rgba(255,255,255,0.97)",
    borderRadius: "20px",
    padding: "30px 40px",
    maxWidth: "1000px",
    width: "100%",
    boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
  },
  title: {
    color: "#007BFF",
    marginBottom: "10px",
    textAlign: "center",
  },
  subtitle: {
    textAlign: "center",
    color: "#444",
    fontSize: "15px",
    marginBottom: "30px",
  },
  buttonGroup: {
    display: "flex",
    justifyContent: "center",
    gap: "15px",
    marginBottom: "25px",
  },
  primaryBtn: {
    background: "#007BFF",
    color: "white",
    padding: "10px 20px",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    fontSize: "15px",
  },
  routeBtn: {
    background: "linear-gradient(90deg, #00C6FF, #0072FF)",
    color: "white",
    padding: "10px 20px",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    fontSize: "15px",
  },
  tableContainer: {
    overflowX: "auto",
    marginBottom: "25px",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  dropdown: {
    padding: "6px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    fontSize: "14px",
  },
  mapContainer: {
    marginTop: "30px",
  },
};

export default App;
