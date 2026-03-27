import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { SERVICE_LABEL } from "../../utils/services";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("providers");
  const [providers, setProviders] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rejectModal, setRejectModal] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  useEffect(() => { fetchAll(); }, []); // eslint-disable-line

  const fetchAll = async () => {
    try {
      const headers = { Authorization: `Bearer ${user.token}` };
      const [p, f, b, s] = await Promise.all([
        axios.get("http://localhost:5000/api/admin/providers", { headers }),
        axios.get("http://localhost:5000/api/admin/farmers", { headers }),
        axios.get("http://localhost:5000/api/bookings/all", { headers }),
        axios.get("http://localhost:5000/api/admin/stats", { headers }),
      ]);
      setProviders(p.data); setFarmers(f.data); setBookings(b.data); setStats(s.data);
    } catch (err) { console.log(err); }
    setLoading(false);
  };

  const handleApprove = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/admin/providers/${id}`, { status: "approved" }, { headers: { Authorization: `Bearer ${user.token}` } });
      alert("Provider approved!"); fetchAll();
    } catch (err) { alert("Failed"); }
  };

  const handleReject = async () => {
    try {
      await axios.put(`http://localhost:5000/api/admin/providers/${selectedId}`, { status: "rejected", rejectionReason: rejectReason }, { headers: { Authorization: `Bearer ${user.token}` } });
      alert("Provider rejected!"); setRejectModal(false); setRejectReason(""); fetchAll();
    } catch (err) { alert("Failed"); }
  };

  const handleBan = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      await axios.put(`http://localhost:5000/api/admin/ban/${id}`, {}, { headers: { Authorization: `Bearer ${user.token}` } });
      alert("User status updated!"); fetchAll();
    } catch (err) { alert("Failed"); }
  };

  const statusColor = { pending: "#f57f17", approved: "#2e7d32", rejected: "#c62828", accepted: "#2e7d32", cancelled: "#777", completed: "#1565c0" };

  return (
    <div style={styles.container}>
      <div style={styles.navbar}>
        <h1 style={styles.navTitle}>🛡️ Admin Dashboard</h1>
        <button style={styles.logoutBtn} onClick={() => { logout(); navigate("/login"); }}>Logout</button>
      </div>

      {stats && (
        <div style={styles.statsGrid}>
          {[["👨‍🌾", stats.totalFarmers, "Farmers"], ["🔧", stats.totalProviders, "Providers"], ["✅", stats.approved, "Approved"], ["⏳", stats.pending, "Pending"], ["📋", bookings.length, "Bookings"]].map(([icon, num, label]) => (
            <div key={label} style={styles.statCard}>
              <p style={{ fontSize: "24px" }}>{icon}</p>
              <p style={styles.statNum}>{num}</p>
              <p style={styles.statLabel}>{label}</p>
            </div>
          ))}
        </div>
      )}

      <div style={styles.tabs}>
        {["providers", "farmers", "bookings"].map((t) => (
          <button key={t} style={{ ...styles.tab, ...(tab === t ? styles.activeTab : {}) }} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      <div style={styles.content}>
        {loading ? <p style={styles.center}>Loading...</p> : (
          <>
            {tab === "providers" && (
              <>
                <h2 style={styles.heading}>Service Providers</h2>
                {providers.map((p) => (
                  <div key={p._id} style={styles.card}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                      <div>
                        <h3 style={{ color: "#333", marginBottom: "6px" }}>{p.userId?.name}</h3>
                        <p style={styles.detail}>📧 {p.userId?.email}</p>
                        <p style={styles.detail}>📞 {p.userId?.phone}</p>
                        <p style={styles.detail}>📍 {p.location}</p>
                        <p style={styles.detail}>🛠️ {p.services.map(s => SERVICE_LABEL[s.serviceType] || s.serviceType).join(", ") || "No services yet"}</p>
                        <div style={{ display: "flex", gap: "10px", marginTop: "8px", flexWrap: "wrap" }}>
                          {p.photo ? (
                            <a href={`http://localhost:5000/uploads/${p.photo.split("/").pop()}`} target="_blank" rel="noreferrer" style={styles.docLink}>
                              🖼️ View Photo
                            </a>
                          ) : <span style={styles.docMissing}>🖼️ No Photo</span>}
                          {p.idProof ? (
                            <a href={`http://localhost:5000/uploads/${p.idProof.split("/").pop()}`} target="_blank" rel="noreferrer" style={styles.docLink}>
                              🪪 View ID Proof
                            </a>
                          ) : <span style={styles.docMissing}>🪪 No ID Proof</span>}
                        </div>
                      </div>
                      <span style={{ background: statusColor[p.status], color: "white", padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "600" }}>{p.status.toUpperCase()}</span>
                    </div>
                    {p.status === "pending" && (
                      <div style={{ display: "flex", gap: "10px" }}>
                        <button style={styles.approveBtn} onClick={() => handleApprove(p._id)}>✅ Approve</button>
                        <button style={styles.rejectBtn} onClick={() => { setSelectedId(p._id); setRejectModal(true); }}>❌ Reject</button>
                      </div>
                    )}
                  </div>
                ))}
              </>
            )}

            {tab === "farmers" && (
              <>
                <h2 style={styles.heading}>Farmers</h2>
                {farmers.map((f) => (
                  <div key={f._id} style={styles.card}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                      <div>
                        <h3 style={{ color: "#333", marginBottom: "6px" }}>{f.name}</h3>
                        <p style={styles.detail}>📧 {f.email}</p>
                        <p style={styles.detail}>📞 {f.phone}</p>
                      </div>
                      <span style={{ background: f.isBanned ? "#c62828" : "#2e7d32", color: "white", padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "600" }}>{f.isBanned ? "BANNED" : "ACTIVE"}</span>
                    </div>
                    <button style={f.isBanned ? styles.approveBtn : styles.rejectBtn} onClick={() => handleBan(f._id)}>{f.isBanned ? "✅ Unban" : "🚫 Ban"}</button>
                  </div>
                ))}
              </>
            )}

            {tab === "bookings" && (
              <>
                <h2 style={styles.heading}>All Bookings</h2>
                {bookings.map((b) => (
                  <div key={b._id} style={styles.card}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <h3 style={{ color: "#333", marginBottom: "6px" }}>{SERVICE_LABEL[b.serviceType] || b.serviceType}</h3>
                        <p style={styles.detail}>👨‍🌾 {b.farmerId?.name}</p>
                        <p style={styles.detail}>🔧 {b.serviceProviderId?.userId?.name}</p>
                        <p style={styles.detail}>📅 {b.date} | 📍 {b.location}</p>
                      </div>
                      <span style={{ background: statusColor[b.status] || "#777", color: "white", padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "600" }}>{b.status.toUpperCase()}</span>
                    </div>
                  </div>
                ))}
              </>
            )}
          </>
        )}
      </div>

      {rejectModal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3 style={{ color: "#c62828", marginBottom: "8px" }}>❌ Reject Provider</h3>
            <p style={{ color: "#777", marginBottom: "16px", fontSize: "14px" }}>Please provide a reason:</p>
            <textarea style={{ ...styles.input, marginBottom: "16px" }} placeholder="Enter rejection reason..." value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} rows={4} />
            <div style={{ display: "flex", gap: "12px" }}>
              <button style={styles.cancelBtn} onClick={() => setRejectModal(false)}>Cancel</button>
              <button style={styles.rejectBtn} onClick={handleReject}>Reject</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { minHeight: "100vh", background: "#f5f5f5" },
  navbar: { background: "#4a148c", padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  navTitle: { color: "white", fontSize: "20px" },
  logoutBtn: { background: "#c62828", color: "white", border: "none", padding: "8px 16px", borderRadius: "8px", fontWeight: "600" },
  statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "16px", padding: "24px", background: "#4a148c" },
  statCard: { background: "rgba(255,255,255,0.15)", borderRadius: "12px", padding: "16px", textAlign: "center" },
  statNum: { color: "white", fontSize: "28px", fontWeight: "700" },
  statLabel: { color: "rgba(255,255,255,0.8)", fontSize: "12px" },
  tabs: { display: "flex", background: "white", padding: "0 24px", borderBottom: "2px solid #eee" },
  tab: { padding: "16px 20px", border: "none", background: "none", color: "#777", fontWeight: "600", fontSize: "14px", borderBottom: "2px solid transparent", marginBottom: "-2px" },
  activeTab: { color: "#4a148c", borderBottom: "2px solid #4a148c" },
  content: { padding: "24px" },
  heading: { color: "#333", marginBottom: "16px", fontSize: "20px" },
  center: { textAlign: "center", color: "#777" },
  card: { background: "white", borderRadius: "12px", padding: "20px", boxShadow: "0 2px 10px rgba(0,0,0,0.08)", marginBottom: "16px" },
  detail: { color: "#777", fontSize: "13px", lineHeight: "1.8" },
  approveBtn: { padding: "8px 20px", background: "#e8f5e9", color: "#2e7d32", border: "none", borderRadius: "8px", fontWeight: "600", fontSize: "13px" },
  rejectBtn: { padding: "8px 20px", background: "#ffebee", color: "#c62828", border: "none", borderRadius: "8px", fontWeight: "600", fontSize: "13px" },
  overlay: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "white", borderRadius: "16px", padding: "30px", width: "90%", maxWidth: "400px" },
  input: { width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "14px" },
  cancelBtn: { flex: 1, padding: "10px", background: "#f5f5f5", border: "none", borderRadius: "8px", fontWeight: "600" },
  docLink: { display: "inline-block", padding: "5px 12px", background: "#ede7f6", color: "#4a148c", borderRadius: "8px", fontSize: "12px", fontWeight: "600", textDecoration: "none" },
  docMissing: { display: "inline-block", padding: "5px 12px", background: "#f5f5f5", color: "#aaa", borderRadius: "8px", fontSize: "12px" },
};
