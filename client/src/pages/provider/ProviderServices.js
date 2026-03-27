import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { SERVICE_TYPES, SERVICE_CATEGORIES, SERVICE_LABEL } from "../../utils/services";

export default function ProviderServices() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState([]);
  const [location, setLocation] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [activeCategory, setActiveCategory] = useState("Machinery");

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  useEffect(() => {
    axios.get("http://localhost:5000/api/provider/profile", { headers: { Authorization: `Bearer ${user.token}` } })
      .then(({ data }) => { setServices(data.services || []); setLocation(data.location || ""); })
      .catch(console.log)
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line

  const isSelected = (value) => !!services.find(s => s.serviceType === value);

  const toggleService = (value) => {
    if (isSelected(value)) {
      setServices(services.filter(s => s.serviceType !== value));
    } else {
      setServices([...services, { serviceType: value, price: "", availability: "", description: "" }]);
    }
  };

  const updateField = (index, field, val) => {
    const updated = [...services]; updated[index][field] = val; setServices(updated);
  };

  const handleSave = async () => {
    const incomplete = services.find(s => !s.price || !s.availability);
    if (incomplete) return showToast("Please fill price and availability for all services", "error");
    setSaving(true);
    try {
      await axios.put("http://localhost:5000/api/provider/services", { services, location }, { headers: { Authorization: `Bearer ${user.token}` } });
      showToast("Services updated successfully!");
    } catch (err) { showToast("Save failed", "error"); }
    setSaving(false);
  };

  const categoryIcons = { Machinery: "⚙️", "Water Works": "💧", Labour: "👷", Advisory: "🔬", Supplies: "📦", Logistics: "🚛" };
  const categorized = SERVICE_CATEGORIES.reduce((acc, cat) => { acc[cat] = SERVICE_TYPES.filter(s => s.category === cat); return acc; }, {});

  return (
    <div style={styles.container}>
      <div style={styles.navbar}>
        <h1 style={styles.navTitle}>🔧 Service Provider</h1>
        <div style={{ display: "flex", gap: "12px" }}>
          <button style={styles.navBtn} onClick={() => navigate("/provider")}>Dashboard</button>
          <button style={styles.navBtn} onClick={() => navigate("/profile")}>👤 Profile</button>
          <button style={styles.logoutBtn} onClick={() => { logout(); navigate("/login"); }}>Logout</button>
        </div>
      </div>

      {toast && <div style={{ ...styles.toast, background: toast.type === "error" ? "#c62828" : "#1565c0" }}>{toast.type === "error" ? "❌" : "✅"} {toast.msg}</div>}

      <div style={styles.content}>
        <h2 style={styles.heading}>My Services</h2>
        {loading ? <p style={styles.center}>Loading...</p> : (
          <>
            {/* Location */}
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>📍 Service Location</h3>
              <input style={styles.input} type="text" placeholder="Enter your city / district" value={location} onChange={e => setLocation(e.target.value)} />
            </div>

            {/* Service Selection */}
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>🛠️ Services I Offer</h3>
              <p style={{ color: "#888", fontSize: "13px", marginBottom: "14px" }}>Click a service to add or remove it. Then fill in pricing details below.</p>

              {/* Category Tabs */}
              <div style={styles.categoryTabs}>
                {SERVICE_CATEGORIES.map(cat => (
                  <button key={cat} type="button"
                    style={{ ...styles.catTab, ...(activeCategory === cat ? styles.catTabActive : {}) }}
                    onClick={() => setActiveCategory(cat)}>
                    {categoryIcons[cat]} {cat}
                    {categorized[cat].some(s => isSelected(s.value)) && (
                      <span style={styles.catBadge}>{categorized[cat].filter(s => isSelected(s.value)).length}</span>
                    )}
                  </button>
                ))}
              </div>

              {/* Service Cards */}
              <div style={styles.serviceGrid}>
                {categorized[activeCategory].map(svc => {
                  const selected = isSelected(svc.value);
                  return (
                    <div key={svc.value}
                      style={{ ...styles.serviceCard, ...(selected ? styles.serviceCardSelected : {}) }}
                      onClick={() => toggleService(svc.value)}>
                      <div style={styles.serviceCardTop}>
                        <span style={{ fontSize: "22px" }}>{svc.label.split(" ")[0]}</span>
                        <div style={{ ...styles.checkbox, ...(selected ? styles.checkboxChecked : {}) }}>
                          {selected && "✓"}
                        </div>
                      </div>
                      <p style={styles.serviceCardName}>{svc.label.replace(/^\S+\s/, "")}</p>
                      <p style={styles.serviceCardDesc}>{svc.desc}</p>
                    </div>
                  );
                })}
              </div>

              {services.length === 0 && (
                <div style={styles.noServiceNotice}>⚠️ No services selected yet — click the cards above to add services</div>
              )}
            </div>

            {/* Pricing details for selected services */}
            {services.length > 0 && (
              <div style={styles.card}>
                <h3 style={styles.cardTitle}>💰 Pricing & Availability</h3>
                <p style={{ color: "#888", fontSize: "13px", marginBottom: "14px" }}>Set price and availability for each of your {services.length} service{services.length > 1 ? "s" : ""}:</p>
                {services.map((s, i) => {
                  const meta = SERVICE_TYPES.find(st => st.value === s.serviceType);
                  return (
                    <div key={s.serviceType} style={styles.detailCard}>
                      <div style={styles.detailHeader}>
                        <span style={{ fontWeight: "700", color: "#1565c0" }}>{meta?.label}</span>
                        <button style={styles.removeBtn} onClick={() => toggleService(s.serviceType)}>✕ Remove</button>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                        <div>
                          <label style={styles.label}>Price (₹) *</label>
                          <input style={styles.input} type="number" placeholder="e.g. 1500" value={s.price}
                            onChange={e => updateField(i, "price", e.target.value)} />
                        </div>
                        <div>
                          <label style={styles.label}>Availability *</label>
                          <input style={styles.input} type="text" placeholder="e.g. Mon–Sat, 8am–6pm" value={s.availability}
                            onChange={e => updateField(i, "availability", e.target.value)} />
                        </div>
                      </div>
                      <div style={{ marginTop: "10px" }}>
                        <label style={styles.label}>Description (optional)</label>
                        <textarea style={{ ...styles.input, resize: "vertical" }} rows={2}
                          placeholder="Any extra details about your service..."
                          value={s.description} onChange={e => updateField(i, "description", e.target.value)} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <button style={styles.saveBtn} onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : `💾 Save ${services.length} Service${services.length !== 1 ? "s" : ""}`}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: "100vh", background: "#f5f5f5" },
  navbar: { background: "#1565c0", padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  navTitle: { color: "white", fontSize: "20px" },
  navBtn: { background: "white", color: "#1565c0", border: "none", padding: "8px 16px", borderRadius: "8px", fontWeight: "600", cursor: "pointer" },
  logoutBtn: { background: "#c62828", color: "white", border: "none", padding: "8px 16px", borderRadius: "8px", fontWeight: "600", cursor: "pointer" },
  toast: { color: "white", padding: "12px 24px", textAlign: "center", fontWeight: "600", fontSize: "14px" },
  content: { padding: "24px", maxWidth: "680px", margin: "0 auto" },
  heading: { color: "#1565c0", marginBottom: "20px", fontSize: "22px" },
  center: { textAlign: "center", color: "#777", padding: "20px" },
  card: { background: "white", borderRadius: "12px", padding: "20px", boxShadow: "0 2px 10px rgba(0,0,0,0.08)", marginBottom: "20px" },
  cardTitle: { color: "#333", fontSize: "16px", fontWeight: "700", marginBottom: "14px" },
  input: { width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "14px", boxSizing: "border-box" },
  label: { display: "block", marginBottom: "5px", color: "#555", fontWeight: "600", fontSize: "13px" },
  categoryTabs: { display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "14px" },
  catTab: { padding: "6px 12px", borderRadius: "20px", border: "1px solid #ddd", background: "#f5f5f5", color: "#555", fontSize: "12px", cursor: "pointer", fontWeight: "600", display: "flex", alignItems: "center", gap: "5px" },
  catTabActive: { background: "#1565c0", color: "white", border: "1px solid #1565c0" },
  catBadge: { background: "#c62828", color: "white", borderRadius: "50%", minWidth: "16px", height: "16px", fontSize: "10px", display: "inline-flex", alignItems: "center", justifyContent: "center" },
  serviceGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" },
  serviceCard: { border: "2px solid #eee", borderRadius: "10px", padding: "12px", cursor: "pointer", background: "#fafafa" },
  serviceCardSelected: { border: "2px solid #1565c0", background: "#e3f2fd" },
  serviceCardTop: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "6px" },
  checkbox: { width: "20px", height: "20px", borderRadius: "50%", border: "2px solid #ccc", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "700", flexShrink: 0 },
  checkboxChecked: { background: "#1565c0", border: "2px solid #1565c0", color: "white" },
  serviceCardName: { fontWeight: "700", fontSize: "13px", color: "#333", margin: "0 0 4px" },
  serviceCardDesc: { fontSize: "11px", color: "#888", margin: 0, lineHeight: "1.4" },
  detailCard: { background: "#f8faff", border: "1px solid #e3f2fd", borderRadius: "10px", padding: "14px", marginBottom: "12px" },
  detailHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" },
  removeBtn: { background: "#ffebee", color: "#c62828", border: "none", borderRadius: "6px", padding: "4px 10px", fontSize: "12px", cursor: "pointer", fontWeight: "600" },
  noServiceNotice: { background: "#fff8e1", color: "#f57f17", padding: "10px 14px", borderRadius: "8px", fontSize: "13px", fontWeight: "600", marginTop: "12px" },
  saveBtn: { width: "100%", padding: "13px", background: "#1565c0", color: "white", border: "none", borderRadius: "10px", fontWeight: "700", fontSize: "15px", cursor: "pointer" },
};
