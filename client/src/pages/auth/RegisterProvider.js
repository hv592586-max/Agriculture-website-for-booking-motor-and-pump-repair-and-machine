import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { SERVICE_TYPES, SERVICE_CATEGORIES } from "../../utils/services";

export default function RegisterProvider() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", location: "" });
  const [photo, setPhoto] = useState(null);
  const [idProof, setIdProof] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState("Machinery");

  // Selected services: array of { serviceType, price, availability, description }
  const [selectedServices, setSelectedServices] = useState([]);

  const toggleService = (value) => {
    if (selectedServices.find(s => s.serviceType === value)) {
      setSelectedServices(selectedServices.filter(s => s.serviceType !== value));
    } else {
      setSelectedServices([...selectedServices, { serviceType: value, price: "", availability: "", description: "" }]);
    }
  };

  const updateServiceField = (index, field, val) => {
    const updated = [...selectedServices];
    updated[index][field] = val;
    setSelectedServices(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedServices.length === 0) return setError("Please select at least one service you offer.");
    const incomplete = selectedServices.find(s => !s.price || !s.availability);
    if (incomplete) return setError("Please fill in price and availability for all selected services.");
    setLoading(true);
    setError("");
    try {
      const formData = new FormData();
      Object.keys(form).forEach((key) => formData.append(key, form[key]));
      formData.append("services", JSON.stringify(selectedServices));
      if (photo) formData.append("photo", photo);
      if (idProof) formData.append("idProof", idProof);
      await axios.post("http://localhost:5000/api/auth/register/provider", formData);
      alert("Registration successful! Please wait for admin approval.");
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
    setLoading(false);
  };

  const categorized = SERVICE_CATEGORIES.reduce((acc, cat) => {
    acc[cat] = SERVICE_TYPES.filter(s => s.category === cat);
    return acc;
  }, {});

  const categoryIcons = { Machinery: "⚙️", "Water Works": "💧", Labour: "👷", Advisory: "🔬", Supplies: "📦", Logistics: "🚛" };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.logo}>🔧</div>
        <h2 style={styles.title}>Service Provider Registration</h2>
        <p style={{ textAlign: "center", color: "#777", fontSize: "13px", marginBottom: "24px" }}>Register your farming services business</p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Basic Info */}
          <div style={styles.sectionHeader}>👤 Personal Information</div>
          {[
            { field: "name", placeholder: "Your full name", type: "text" },
            { field: "email", placeholder: "Your email address", type: "email" },
            { field: "phone", placeholder: "Your phone number", type: "text" },
            { field: "location", placeholder: "Your city / district", type: "text" },
            { field: "password", placeholder: "Create a password (min 6 chars)", type: "password" },
          ].map(({ field, placeholder, type }) => (
            <div key={field} style={styles.formGroup}>
              <label style={styles.label}>{field.charAt(0).toUpperCase() + field.slice(1)}</label>
              <input style={styles.input} type={type} placeholder={placeholder}
                value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} required />
            </div>
          ))}

          {/* Services Selection */}
          <div style={styles.sectionHeader}>🛠️ Services You Offer</div>
          <p style={{ color: "#777", fontSize: "13px", marginBottom: "14px" }}>Select all services you provide. You can add pricing details after selecting.</p>

          {/* Category Tabs */}
          <div style={styles.categoryTabs}>
            {SERVICE_CATEGORIES.map(cat => (
              <button key={cat} type="button"
                style={{ ...styles.catTab, ...(activeCategory === cat ? styles.catTabActive : {}) }}
                onClick={() => setActiveCategory(cat)}>
                {categoryIcons[cat]} {cat}
              </button>
            ))}
          </div>

          {/* Service Cards for active category */}
          <div style={styles.serviceGrid}>
            {categorized[activeCategory].map(svc => {
              const isSelected = !!selectedServices.find(s => s.serviceType === svc.value);
              return (
                <div key={svc.value}
                  style={{ ...styles.serviceCard, ...(isSelected ? styles.serviceCardSelected : {}) }}
                  onClick={() => toggleService(svc.value)}>
                  <div style={styles.serviceCardTop}>
                    <span style={{ fontSize: "22px" }}>{svc.label.split(" ")[0]}</span>
                    <div style={{ ...styles.checkbox, ...(isSelected ? styles.checkboxChecked : {}) }}>
                      {isSelected && "✓"}
                    </div>
                  </div>
                  <p style={styles.serviceCardName}>{svc.label.replace(/^\S+\s/, "")}</p>
                  <p style={styles.serviceCardDesc}>{svc.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Selected services detail form */}
          {selectedServices.length > 0 && (
            <div style={{ marginTop: "20px" }}>
              <div style={styles.sectionHeader}>💰 Pricing & Availability</div>
              <p style={{ color: "#777", fontSize: "13px", marginBottom: "14px" }}>Fill in the details for each selected service:</p>
              {selectedServices.map((s, i) => {
                const meta = SERVICE_TYPES.find(st => st.value === s.serviceType);
                return (
                  <div key={s.serviceType} style={styles.detailCard}>
                    <div style={styles.detailHeader}>
                      <span style={{ fontWeight: "700", color: "#333" }}>{meta?.label}</span>
                      <button type="button" style={styles.removeBtn} onClick={() => toggleService(s.serviceType)}>✕ Remove</button>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                      <div>
                        <label style={styles.label}>Price (₹) *</label>
                        <input style={styles.input} type="number" placeholder="e.g. 1500" value={s.price}
                          onChange={e => updateServiceField(i, "price", e.target.value)} required />
                      </div>
                      <div>
                        <label style={styles.label}>Availability *</label>
                        <input style={styles.input} type="text" placeholder="e.g. Mon–Sat, 8am–6pm" value={s.availability}
                          onChange={e => updateServiceField(i, "availability", e.target.value)} required />
                      </div>
                    </div>
                    <div style={{ marginTop: "10px" }}>
                      <label style={styles.label}>Description (optional)</label>
                      <textarea style={{ ...styles.input, resize: "vertical" }} rows={2} placeholder="Any extra info about your service..."
                        value={s.description} onChange={e => updateServiceField(i, "description", e.target.value)} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {selectedServices.length === 0 && (
            <div style={styles.noServiceNotice}>⚠️ No services selected yet — please select at least one above</div>
          )}

          {/* Documents */}
          <div style={{ ...styles.sectionHeader, marginTop: "24px" }}>📄 Documents (optional)</div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Profile Photo</label>
            <input style={styles.input} type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files[0])} />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>ID Proof</label>
            <input style={styles.input} type="file" accept="image/*,.pdf" onChange={(e) => setIdProof(e.target.files[0])} />
          </div>

          {/* Summary Badge */}
          {selectedServices.length > 0 && (
            <div style={styles.summaryBadge}>
              ✅ {selectedServices.length} service{selectedServices.length > 1 ? "s" : ""} selected:{" "}
              {selectedServices.map(s => SERVICE_TYPES.find(t => t.value === s.serviceType)?.label).join(", ")}
            </div>
          )}

          <button style={{ ...styles.button, opacity: loading ? 0.7 : 1 }} type="submit" disabled={loading}>
            {loading ? "Registering..." : "Register as Service Provider"}
          </button>
        </form>

        <div style={styles.links}>
          <p>Already have an account? <Link to="/login" style={styles.link}>Login here</Link></p>
          <p style={{ marginTop: "6px" }}>Are you a farmer? <Link to="/register/farmer" style={styles.link}>Register as Farmer</Link></p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #e8f5e9, #c8e6c9)", padding: "24px 0" },
  card: { background: "white", padding: "36px", borderRadius: "16px", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", width: "100%", maxWidth: "560px", margin: "0 auto" },
  logo: { fontSize: "48px", textAlign: "center", marginBottom: "8px" },
  title: { textAlign: "center", color: "#2e7d32", fontSize: "22px", marginBottom: "0" },
  sectionHeader: { background: "#f1f8e9", color: "#2e7d32", fontWeight: "700", fontSize: "13px", padding: "8px 12px", borderRadius: "8px", marginBottom: "14px", marginTop: "8px", borderLeft: "3px solid #2e7d32" },
  formGroup: { marginBottom: "14px" },
  label: { display: "block", marginBottom: "5px", color: "#555", fontWeight: "600", fontSize: "13px" },
  input: { width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "14px", boxSizing: "border-box" },
  categoryTabs: { display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "14px" },
  catTab: { padding: "6px 12px", borderRadius: "20px", border: "1px solid #ddd", background: "#f5f5f5", color: "#555", fontSize: "12px", cursor: "pointer", fontWeight: "600" },
  catTabActive: { background: "#2e7d32", color: "white", border: "1px solid #2e7d32" },
  serviceGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "4px" },
  serviceCard: { border: "2px solid #eee", borderRadius: "10px", padding: "12px", cursor: "pointer", transition: "all 0.15s", background: "#fafafa" },
  serviceCardSelected: { border: "2px solid #2e7d32", background: "#f1f8e9" },
  serviceCardTop: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "6px" },
  checkbox: { width: "20px", height: "20px", borderRadius: "50%", border: "2px solid #ccc", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "700", flexShrink: 0 },
  checkboxChecked: { background: "#2e7d32", border: "2px solid #2e7d32", color: "white" },
  serviceCardName: { fontWeight: "700", fontSize: "13px", color: "#333", margin: "0 0 4px" },
  serviceCardDesc: { fontSize: "11px", color: "#888", margin: 0, lineHeight: "1.4" },
  detailCard: { background: "#fafafa", border: "1px solid #e8f5e9", borderRadius: "10px", padding: "14px", marginBottom: "12px" },
  detailHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" },
  removeBtn: { background: "#ffebee", color: "#c62828", border: "none", borderRadius: "6px", padding: "4px 10px", fontSize: "12px", cursor: "pointer", fontWeight: "600" },
  noServiceNotice: { background: "#fff8e1", color: "#f57f17", padding: "10px 14px", borderRadius: "8px", fontSize: "13px", fontWeight: "600", marginBottom: "8px" },
  summaryBadge: { background: "#e8f5e9", color: "#2e7d32", padding: "10px 14px", borderRadius: "8px", fontSize: "13px", fontWeight: "600", marginBottom: "16px", marginTop: "4px", lineHeight: "1.5" },
  button: { width: "100%", padding: "13px", background: "#2e7d32", color: "white", border: "none", borderRadius: "10px", fontSize: "15px", fontWeight: "700", marginTop: "8px", cursor: "pointer" },
  error: { background: "#ffebee", color: "#c62828", padding: "10px", borderRadius: "8px", marginBottom: "16px", textAlign: "center", fontSize: "13px" },
  links: { marginTop: "20px", textAlign: "center", color: "#555", fontSize: "14px" },
  link: { color: "#2e7d32", fontWeight: "600", textDecoration: "none" },
};
